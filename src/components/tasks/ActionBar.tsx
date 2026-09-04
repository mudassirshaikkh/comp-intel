"use client";

import { useState, useTransition } from "react";
import { formatCount } from "@/lib/tasks/format";

type Interactions = { liked: boolean; saved: boolean; subscribed: boolean };
type Counts = { likeCount: number; saveCount: number; subscriberCount: number };

export default function ActionBar({
  slug,
  initialInteractions,
  initialCounts,
}: {
  slug: string;
  initialInteractions: Interactions;
  initialCounts: Counts;
}) {
  const [interactions, setInteractions] = useState(initialInteractions);
  const [counts, setCounts] = useState(initialCounts);
  const [copied, setCopied] = useState(false);
  const [, startTransition] = useTransition();

  function toggle(type: "LIKE" | "SAVE" | "SUBSCRIBE") {
    const key = type === "LIKE" ? "liked" : type === "SAVE" ? "saved" : "subscribed";
    const countKey = type === "LIKE" ? "likeCount" : type === "SAVE" ? "saveCount" : "subscriberCount";
    const wasActive = interactions[key];

    // Optimistic toggle, reconciled against the server response once it lands.
    setInteractions((s) => ({ ...s, [key]: !wasActive }));
    setCounts((c) => ({ ...c, [countKey]: c[countKey] + (wasActive ? -1 : 1) }));

    startTransition(async () => {
      try {
        const res = await fetch(`/api/tasks/${slug}/interact`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ type }),
        });
        if (!res.ok) throw new Error("request failed");
        const data = await res.json();
        setInteractions((s) => ({ ...s, [key]: data.active }));
        setCounts({
          likeCount: data.likeCount,
          saveCount: data.saveCount,
          subscriberCount: data.subscriberCount,
        });
      } catch {
        // Roll back on failure.
        setInteractions((s) => ({ ...s, [key]: wasActive }));
        setCounts((c) => ({ ...c, [countKey]: c[countKey] + (wasActive ? 1 : -1) }));
      }
    });
  }

  async function handleShare() {
    try {
      const url = window.location.href;
      await navigator.clipboard.writeText(url);
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    } catch {
      // no-op
    }
  }

  return (
    <div className="flex flex-wrap items-center gap-2">
      <button
        type="button"
        onClick={() => toggle("LIKE")}
        className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-sm font-medium ring-1 ring-inset transition ${
          interactions.liked
            ? "bg-rose-500/15 text-rose-300 ring-rose-500/40"
            : "bg-white/[0.03] text-white/70 ring-white/10 hover:bg-white/[0.07]"
        }`}
      >
        <svg viewBox="0 0 16 16" className="h-3.5 w-3.5" aria-hidden fill={interactions.liked ? "currentColor" : "none"}>
          <path
            d="M8 13.5s-5.5-3.36-5.5-7.19C2.5 4.16 4.07 2.75 5.9 2.75c1.15 0 2.1.62 2.6 1.53.5-.91 1.45-1.53 2.6-1.53 1.83 0 3.4 1.41 3.4 3.56 0 3.83-5.5 7.19-5.5 7.19Z"
            stroke="currentColor"
            strokeWidth="1.4"
            strokeLinejoin="round"
          />
        </svg>
        {formatCount(counts.likeCount)}
      </button>

      <button
        type="button"
        onClick={() => toggle("SAVE")}
        className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-sm font-medium ring-1 ring-inset transition ${
          interactions.saved
            ? "bg-amber-500/15 text-amber-300 ring-amber-500/40"
            : "bg-white/[0.03] text-white/70 ring-white/10 hover:bg-white/[0.07]"
        }`}
      >
        <span aria-hidden>{interactions.saved ? "🔖" : "📑"}</span>
        {formatCount(counts.saveCount)} saves
      </button>

      <button
        type="button"
        onClick={() => toggle("SUBSCRIBE")}
        className={`inline-flex items-center gap-1.5 rounded-full px-4 py-1.5 text-sm font-semibold transition ${
          interactions.subscribed
            ? "bg-white/10 text-white ring-1 ring-inset ring-white/20"
            : "bg-gradient-to-r from-orange-500 to-fuchsia-600 text-white hover:brightness-110"
        }`}
      >
        <span aria-hidden>🔔</span>
        {interactions.subscribed ? "Subscribed" : "Subscribe"}
        <span className="text-white/70">&middot; {formatCount(counts.subscriberCount)}</span>
      </button>

      <button
        type="button"
        onClick={handleShare}
        className="inline-flex h-8 w-8 items-center justify-center rounded-full bg-white/[0.03] text-white/60 ring-1 ring-inset ring-white/10 transition hover:bg-white/[0.07] hover:text-white"
        aria-label="Copy link to this task"
        title={copied ? "Copied!" : "Share"}
      >
        {copied ? "✓" : "🔗"}
      </button>
    </div>
  );
}
