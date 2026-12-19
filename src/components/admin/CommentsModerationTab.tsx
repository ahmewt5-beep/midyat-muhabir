"use client";

import { useState } from "react";
import { Check, EyeOff, Trash2, MessageSquare } from "lucide-react";
import type { AdminCommentItem } from "@/lib/data";

interface CommentsModerationTabProps {
  comments: AdminCommentItem[];
  onApproveToggle: (id: string, isApproved: boolean) => Promise<void>;
  onDelete: (id: string) => void;
}

export default function CommentsModerationTab({
  comments,
  onApproveToggle,
  onDelete,
}: CommentsModerationTabProps) {
  const [filter, setFilter] = useState<"all" | "pending" | "approved">("pending");

  const filtered = comments.filter((c) => {
    if (filter === "pending") return !c.isApproved;
    if (filter === "approved") return c.isApproved;
    return true;
  });

  const pendingCount = comments.filter((c) => !c.isApproved).length;

  return (
    <div className="bg-white dark:bg-[#121215] border border-neutral-200 dark:border-neutral-800 p-6 space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-neutral-200 dark:border-neutral-800">
        <div className="flex items-center space-x-2">
          <MessageSquare className="h-4 w-4 text-black dark:text-white" />
          <h2 className="text-sm font-black uppercase tracking-widest">
            OKUYUCU YORUM MODERASYONU ({comments.length})
          </h2>
        </div>

        <div className="flex items-center space-x-1.5 text-[11px] font-black">
          {(
            [
              { id: "pending", label: `Onay Bekleyen (${pendingCount})` },
              { id: "approved", label: `Yayında (${comments.length - pendingCount})` },
              { id: "all", label: "Tümü" },
            ] as const
          ).map((f) => (
            <button
              key={f.id}
              type="button"
              onClick={() => setFilter(f.id)}
              className={`px-3 py-1.5 border uppercase tracking-wider cursor-pointer ${
                filter === f.id
                  ? "bg-black dark:bg-white text-white dark:text-black border-black dark:border-white"
                  : "border-neutral-300 dark:border-neutral-700 text-neutral-600 dark:text-neutral-300"
              }`}
            >
              {f.label}
            </button>
          ))}
        </div>
      </div>

      {filtered.length === 0 ? (
        <div className="py-12 text-center text-xs text-neutral-500 font-bold">
          Bu filtrede gösterilecek yorum bulunmuyor.
        </div>
      ) : (
        <div className="divide-y divide-neutral-200 dark:divide-neutral-800">
          {filtered.map((c) => (
            <div
              key={c.id}
              className="py-4 flex flex-col sm:flex-row sm:items-start justify-between gap-4"
            >
              <div className="space-y-1.5 flex-1">
                <div className="flex flex-wrap items-center gap-2 text-xs">
                  <span
                    className={`px-2 py-0.5 text-[10px] font-black uppercase tracking-wider ${
                      c.isApproved
                        ? "bg-black dark:bg-white text-white dark:text-black"
                        : "border border-black dark:border-white text-black dark:text-white"
                    }`}
                  >
                    {c.isApproved ? "YAYINDA" : "ONAY BEKLİYOR"}
                  </span>
                  <span className="font-black text-black dark:text-white">{c.authorName}</span>
                  <span className="text-neutral-500">({c.authorEmail})</span>
                  <span className="text-[11px] text-neutral-400">
                    • {new Date(c.createdAt).toLocaleString("tr-TR")}
                  </span>
                </div>
                <p className="text-xs sm:text-sm text-neutral-800 dark:text-neutral-200 leading-relaxed">
                  {c.content}
                </p>
              </div>

              <div className="flex items-center space-x-2 flex-shrink-0">
                <button
                  type="button"
                  onClick={() => void onApproveToggle(c.id, !c.isApproved)}
                  className={`inline-flex items-center space-x-1 px-3 py-1.5 text-[11px] font-black uppercase tracking-wider border cursor-pointer ${
                    c.isApproved
                      ? "border-neutral-300 dark:border-neutral-700 text-neutral-700 dark:text-neutral-300 hover:border-black dark:hover:border-white"
                      : "bg-black dark:bg-white text-white dark:text-black border-black dark:border-white"
                  }`}
                >
                  {c.isApproved ? <EyeOff className="h-3.5 w-3.5" /> : <Check className="h-3.5 w-3.5" />}
                  <span>{c.isApproved ? "Gizle" : "Onayla"}</span>
                </button>
                <button
                  type="button"
                  onClick={() => onDelete(c.id)}
                  className="p-1.5 border border-neutral-300 dark:border-neutral-700 text-neutral-500 hover:text-black dark:hover:text-white hover:border-black dark:hover:border-white cursor-pointer"
                  title="Yorumu Sil"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
