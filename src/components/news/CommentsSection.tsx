"use client";

import { useState } from "react";
import { useSession } from "next-auth/react";
import { MessageSquare, Send, CheckCircle2, AlertCircle } from "lucide-react";
import { CommentItem } from "@/lib/mock-data";

interface CommentsSectionProps {
  newsId?: string;
  columnId?: string;
  initialComments: CommentItem[];
}

export default function CommentsSection({
  newsId,
  columnId,
  initialComments,
}: CommentsSectionProps) {
  const { data: session } = useSession();
  const [comments, setComments] = useState<CommentItem[]>(initialComments);
  const [authorName, setAuthorName] = useState("");
  const [authorEmail, setAuthorEmail] = useState("");
  const [content, setContent] = useState("");
  const [website, setWebsite] = useState(""); // honeypot
  const [submitting, setSubmitting] = useState(false);
  const [successMsg, setSuccessMsg] = useState("");
  const [errorMsg, setErrorMsg] = useState("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!content.trim()) return;

    setSubmitting(true);
    setErrorMsg("");
    setSuccessMsg("");

    try {
      const res = await fetch("/api/comments", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          newsId,
          columnId,
          authorName: session?.user?.name || authorName,
          authorEmail: session?.user?.email || authorEmail,
          content,
          website,
        }),
      });

      const data = (await res.json()) as {
        id?: string;
        authorName?: string;
        content?: string;
        isApproved?: boolean;
        createdAt?: string;
        error?: string;
      };

      if (!res.ok) {
        throw new Error(data.error || "Yorum gönderilemedi.");
      }

      if (data.isApproved) {
        setComments((prev) => [
          {
            id: data.id || `c_${Date.now()}`,
            authorName: data.authorName || session?.user?.name || authorName,
            content: data.content || content,
            createdAt: data.createdAt || new Date().toISOString(),
          },
          ...prev,
        ]);
        setSuccessMsg("Yorumunuz başarıyla yayınlandı.");
      } else {
        setSuccessMsg("Yorumunuz alındı. Editör onayından sonra yayınlanacaktır.");
      }

      setContent("");
      setAuthorName("");
      setAuthorEmail("");
    } catch (err: unknown) {
      setErrorMsg(err instanceof Error ? err.message : "Bir hata oluştu.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section className="mt-10 pt-8 border-t-2 border-black dark:border-white space-y-6">
      <div className="flex items-center space-x-2">
        <MessageSquare className="h-5 w-5 text-black dark:text-white" />
        <h3 className="text-base font-black uppercase tracking-widest text-black dark:text-white">
          Okuyucu Yorumları ({comments.length})
        </h3>
      </div>

      <form
        onSubmit={handleSubmit}
        className="bg-neutral-50 dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 p-5 space-y-4"
      >
        <input
          type="text"
          name="website"
          tabIndex={-1}
          autoComplete="off"
          value={website}
          onChange={(e) => setWebsite(e.target.value)}
          className="hidden"
          aria-hidden="true"
        />
        {successMsg && (
          <div className="p-3 bg-white dark:bg-black border border-black dark:border-white text-xs font-bold flex items-center space-x-2">
            <CheckCircle2 className="h-4 w-4 flex-shrink-0" />
            <span>{successMsg}</span>
          </div>
        )}

        {errorMsg && (
          <div className="p-3 bg-neutral-100 dark:bg-neutral-800 border border-neutral-500 text-xs font-bold flex items-center space-x-2">
            <AlertCircle className="h-4 w-4 flex-shrink-0" />
            <span>{errorMsg}</span>
          </div>
        )}

        {!session ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-[10px] font-black uppercase tracking-wider text-neutral-500 mb-1">
                Adınız Soyadınız *
              </label>
              <input
                type="text"
                required
                value={authorName}
                onChange={(e) => setAuthorName(e.target.value)}
                className="w-full px-3 py-2 text-xs bg-white dark:bg-black border border-neutral-300 dark:border-neutral-700 text-black dark:text-white focus:outline-none focus:border-black dark:focus:border-white"
              />
            </div>
            <div>
              <label className="block text-[10px] font-black uppercase tracking-wider text-neutral-500 mb-1">
                E-Posta Adresiniz *
              </label>
              <input
                type="email"
                required
                value={authorEmail}
                onChange={(e) => setAuthorEmail(e.target.value)}
                className="w-full px-3 py-2 text-xs bg-white dark:bg-black border border-neutral-300 dark:border-neutral-700 text-black dark:text-white focus:outline-none focus:border-black dark:focus:border-white"
              />
            </div>
          </div>
        ) : (
          <p className="text-xs text-neutral-500">
            Yorum yapan: <strong className="text-black dark:text-white">{session.user.name}</strong>
          </p>
        )}

        <div>
          <label className="block text-[10px] font-black uppercase tracking-wider text-neutral-500 mb-1">
            Görüşünüz *
          </label>
          <textarea
            required
            rows={3}
            value={content}
            onChange={(e) => setContent(e.target.value)}
            placeholder="Saygılı ve yapıcı yorumunuzu yazın..."
            className="w-full px-3 py-2 text-xs bg-white dark:bg-black border border-neutral-300 dark:border-neutral-700 text-black dark:text-white focus:outline-none focus:border-black dark:focus:border-white"
          />
        </div>

        <button
          type="submit"
          disabled={submitting}
          className="inline-flex items-center space-x-2 px-5 py-2 bg-black dark:bg-white text-white dark:text-black text-xs font-black uppercase tracking-wider hover:opacity-85 disabled:opacity-50 transition-opacity cursor-pointer"
        >
          <Send className="h-3.5 w-3.5" />
          <span>{submitting ? "Gönderiliyor..." : "Yorumu Gönder"}</span>
        </button>
      </form>

      <div className="space-y-3">
        {comments.length === 0 ? (
          <p className="text-xs text-neutral-500 italic">
            Henüz onaylanmış yorum bulunmuyor. İlk yorumu siz paylaşabilirsiniz.
          </p>
        ) : (
          comments.map((c) => (
            <div
              key={c.id}
              className="p-4 bg-white dark:bg-[#121215] border border-neutral-200 dark:border-neutral-800 space-y-1.5"
            >
              <div className="flex items-center justify-between text-xs">
                <span className="font-black text-black dark:text-white">{c.authorName}</span>
                <span className="text-[11px] text-neutral-400">
                  {new Date(c.createdAt).toLocaleDateString("tr-TR")}
                </span>
              </div>
              <p className="text-xs sm:text-sm text-neutral-700 dark:text-neutral-300 leading-relaxed">
                {c.content}
              </p>
            </div>
          ))
        )}
      </div>
    </section>
  );
}
