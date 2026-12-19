"use client";

import { useState, useEffect } from "react";
import { BarChart3, CheckCircle2 } from "lucide-react";
import type { PollItem } from "@/lib/data";

interface PollWidgetProps {
  initialPoll: PollItem | null;
}

export default function PollWidget({ initialPoll }: PollWidgetProps) {
  const [poll, setPoll] = useState<PollItem | null>(initialPoll);
  const [selectedId, setSelectedId] = useState<string>("");
  const [votedOptionId, setVotedOptionId] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [feedback, setFeedback] = useState<string | null>(null);

  useEffect(() => {
    if (!poll) return;
    const saved = window.localStorage.getItem(`mm_poll_voted_${poll.id}`);
    if (saved) {
      const frame = window.requestAnimationFrame(() => {
        setVotedOptionId(saved);
      });
      return () => window.cancelAnimationFrame(frame);
    }
  }, [poll]);

  if (!poll || poll.options.length === 0) return null;

  const totalVotes = poll.options.reduce((sum, opt) => sum + opt.votes, 0);

  const handleVote = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedId || votedOptionId || submitting) return;

    setSubmitting(true);
    setFeedback(null);

    try {
      const res = await fetch("/api/polls", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ pollId: poll.id, optionId: selectedId }),
      });

      if (res.ok) {
        setPoll((prev) => {
          if (!prev) return prev;
          return {
            ...prev,
            options: prev.options.map((opt) =>
              opt.id === selectedId ? { ...opt, votes: opt.votes + 1 } : opt
            ),
          };
        });
        window.localStorage.setItem(`mm_poll_voted_${poll.id}`, selectedId);
        setVotedOptionId(selectedId);
        setFeedback("Oyunuz kaydedildi. Katılımınız için teşekkürler.");
      } else {
        const data = (await res.json()) as { error?: string };
        setFeedback(data.error || "Oy kaydedilemedi.");
      }
    } catch {
      setFeedback("Bağlantı hatası oluştu.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section className="bg-white dark:bg-neutral-950 border border-neutral-200 dark:border-neutral-800 p-5">
      <div className="flex items-center justify-between border-b-2 border-black dark:border-white pb-2.5 mb-4">
        <div className="flex items-center space-x-2">
          <BarChart3 className="h-4 w-4 text-black dark:text-white" />
          <h3 className="text-xs font-black uppercase tracking-[0.18em] text-black dark:text-white">
            GÜNÜN ANKETİ
          </h3>
        </div>
        <span className="text-[10px] font-bold text-neutral-500 uppercase">
          {totalVotes} Oy
        </span>
      </div>

      <p className="font-masthead text-sm font-black text-black dark:text-white leading-snug mb-4">
        {poll.question}
      </p>

      {votedOptionId ? (
        <div className="space-y-3">
          {poll.options.map((opt) => {
            const pct = totalVotes > 0 ? Math.round((opt.votes / totalVotes) * 100) : 0;
            const isMine = votedOptionId === opt.id;
            return (
              <div key={opt.id} className="space-y-1">
                <div className="flex items-center justify-between text-xs gap-2">
                  <span
                    className={`leading-tight ${
                      isMine
                        ? "font-black text-black dark:text-white"
                        : "font-medium text-neutral-700 dark:text-neutral-300"
                    }`}
                  >
                    {opt.label}
                  </span>
                  <span className="font-black text-black dark:text-white whitespace-nowrap">
                    %{pct}
                  </span>
                </div>
                <div className="w-full h-2 bg-neutral-200 dark:bg-neutral-800 overflow-hidden">
                  <div
                    className={`h-full transition-all duration-500 ${
                      isMine ? "bg-black dark:bg-white" : "bg-neutral-500 dark:bg-neutral-400"
                    }`}
                    style={{ width: `${pct}%` }}
                  />
                </div>
              </div>
            );
          })}

          <div className="pt-2 flex items-center space-x-1.5 text-[11px] font-bold text-neutral-600 dark:text-neutral-400">
            <CheckCircle2 className="h-3.5 w-3.5 text-black dark:text-white flex-shrink-0" />
            <span>{feedback || "Bu ankette oy kullandınız."}</span>
          </div>
        </div>
      ) : (
        <form onSubmit={handleVote} className="space-y-2.5">
          {poll.options.map((opt) => (
            <label
              key={opt.id}
              className={`flex items-start space-x-2.5 p-2.5 border cursor-pointer transition-colors text-xs ${
                selectedId === opt.id
                  ? "border-black dark:border-white bg-neutral-100 dark:bg-neutral-900 font-bold text-black dark:text-white"
                  : "border-neutral-200 dark:border-neutral-800 text-neutral-700 dark:text-neutral-300 hover:border-neutral-400"
              }`}
            >
              <input
                type="radio"
                name={`poll-${poll.id}`}
                value={opt.id}
                checked={selectedId === opt.id}
                onChange={() => setSelectedId(opt.id)}
                className="mt-0.5 accent-black dark:accent-white"
              />
              <span className="leading-snug">{opt.label}</span>
            </label>
          ))}

          {feedback && (
            <p className="text-[11px] font-bold text-neutral-700 dark:text-neutral-300">{feedback}</p>
          )}

          <button
            type="submit"
            disabled={!selectedId || submitting}
            className="w-full mt-2 py-2.5 bg-black dark:bg-white text-white dark:text-black text-xs font-black uppercase tracking-widest hover:bg-neutral-800 dark:hover:bg-neutral-200 transition-colors disabled:opacity-40 cursor-pointer"
          >
            {submitting ? "Kaydediliyor..." : "Oyunu Kullan"}
          </button>
        </form>
      )}
    </section>
  );
}
