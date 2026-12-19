import { NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { prisma, hasDatabaseUrl } from "@/lib/prisma";
import { getActivePoll } from "@/lib/data";
import { requireEditorialSession } from "@/lib/auth";
import { checkRateLimit, getClientIp } from "@/lib/rate-limit";
import { clampString } from "@/lib/security";
import {
  supabaseSelect,
  supabaseMutate,
  isSupabaseAdminConfigured,
} from "@/lib/supabase-rest";

export async function GET() {
  try {
    const poll = await getActivePoll();
    return NextResponse.json(poll);
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : "Anket alınamadı.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

// Yeni aktif anket oluştur (Editör)
export async function POST(req: Request) {
  try {
    const session = await requireEditorialSession();
    if (!session) return NextResponse.json({ error: "Yetkisiz erişim." }, { status: 401 });

    const body = (await req.json()) as { question?: string; options?: string[] };
    const question = clampString(body.question, 220);
    const options = Array.isArray(body.options)
      ? body.options.map((o) => clampString(o, 120)).filter(Boolean).slice(0, 6)
      : [];

    if (!question || options.length < 2) {
      return NextResponse.json(
        { error: "Anket sorusu ve en az 2 seçenek zorunludur." },
        { status: 400 }
      );
    }

    if (prisma && hasDatabaseUrl) {
      await prisma.poll.updateMany({ where: { isActive: true }, data: { isActive: false } });
      const created = await prisma.poll.create({
        data: {
          question,
          isActive: true,
          options: {
            create: options.map((label, idx) => ({ label, sortOrder: idx + 1 })),
          },
        },
        include: { options: true },
      });
      revalidatePath("/");
      return NextResponse.json(created, { status: 201 });
    }

    if (isSupabaseAdminConfigured()) {
      await supabaseMutate("polls", "PATCH", { is_active: false }, "is_active=eq.true");
      const inserted = await supabaseMutate<{ id: string }>("polls", "POST", {
        question,
        is_active: true,
      });
      const pollId = inserted?.[0]?.id;
      if (pollId) {
        for (let i = 0; i < options.length; i++) {
          await supabaseMutate("poll_options", "POST", {
            poll_id: pollId,
            label: options[i],
            votes: 0,
            sort_order: i + 1,
          });
        }
      }
      revalidatePath("/");
      return NextResponse.json({ id: pollId, question }, { status: 201 });
    }

    return NextResponse.json({ error: "Veritabanı yazma anahtarı tanımlı değil." }, { status: 503 });
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : "Anket oluşturulamadı.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

// Okuyucu oyu kullanma (Rate limited)
export async function PATCH(req: Request) {
  try {
    const ip = getClientIp(req);
    const body = (await req.json()) as { pollId?: string; optionId?: string };

    if (!body.pollId || !body.optionId) {
      return NextResponse.json({ error: "Anket ve seçenek bilgisi gereklidir." }, { status: 400 });
    }

    const rl = checkRateLimit(`vote:${ip}:${body.pollId}`, 2, 60 * 60_000);
    if (!rl.allowed) {
      return NextResponse.json({ error: "Bu ankette zaten oy kullandınız." }, { status: 429 });
    }

    if (prisma && hasDatabaseUrl) {
      await prisma.pollOption.update({
        where: { id: body.optionId },
        data: { votes: { increment: 1 } },
      });
      revalidatePath("/");
    } else if (isSupabaseAdminConfigured()) {
      const rows = await supabaseSelect<{ votes?: number }>(
        "poll_options",
        `select=votes&id=eq.${encodeURIComponent(body.optionId)}&limit=1`,
        { revalidate: 0, useServiceRole: true }
      );
      const currentVotes = rows?.[0]?.votes ?? 0;
      await supabaseMutate(
        "poll_options",
        "PATCH",
        { votes: currentVotes + 1 },
        `id=eq.${encodeURIComponent(body.optionId)}`
      );
      revalidatePath("/");
    }

    const updated = await getActivePoll();
    return NextResponse.json({ success: true, poll: updated });
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : "Oy kaydedilemedi.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
