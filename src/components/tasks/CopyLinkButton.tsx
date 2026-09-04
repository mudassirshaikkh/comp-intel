"use client";

import { useState } from "react";

export default function CopyLinkButton({
  slug,
  className,
}: {
  slug: string;
  className?: string;
}) {
  const [copied, setCopied] = useState(false);

  async function handleClick(e: React.MouseEvent) {
    e.preventDefault();
    e.stopPropagation();
    try {
      const url = `${window.location.origin}/tasks/${slug}`;
      await navigator.clipboard.writeText(url);
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    } catch {
      // Clipboard API unavailable — silently no-op, nothing else to fall back to.
    }
  }

  return (
    <button
      type="button"
      onClick={handleClick}
      aria-label="Copy task link"
      title={copied ? "Copied!" : "Copy link"}
      className={
        className ??
        "flex h-7 w-7 items-center justify-center rounded-md text-white/35 transition hover:bg-white/10 hover:text-white"
      }
    >
      {copied ? (
        <svg viewBox="0 0 16 16" fill="none" className="h-3.5 w-3.5">
          <path d="M3 8.5L6.5 12L13 4" stroke="#34d399" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      ) : (
        <svg viewBox="0 0 16 16" fill="none" className="h-3.5 w-3.5">
          <path
            d="M6.5 9.5L9.5 6.5M6.75 4.5L7.4 3.85a2.5 2.5 0 0 1 3.54 3.54l-1.3 1.3M9.25 11.5l-.65.65a2.5 2.5 0 0 1-3.54-3.54l1.3-1.3"
            stroke="currentColor"
            strokeWidth="1.4"
            strokeLinecap="round"
          />
        </svg>
      )}
    </button>
  );
}
