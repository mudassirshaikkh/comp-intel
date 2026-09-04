"use client";

import { useMemo, useState } from "react";
import { PricingBadge } from "./Badges";

type ToolItem = {
  useCase: string;
  tool: {
    id: string;
    name: string;
    tagline: string;
    icon: string;
    pricing: string;
    url: string | null;
  };
};

export default function ToolExplorer({ taskName, items }: { taskName: string; items: ToolItem[] }) {
  const useCases = useMemo(() => [...new Set(items.map((i) => i.useCase))], [items]);
  const [filter, setFilter] = useState<string | null>(null);

  const filtered = filter ? items.filter((i) => i.useCase === filter) : items;
  const spotlight = items[0] ?? null;

  if (items.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-white/10 py-16 text-center">
        <span className="text-3xl">🧰</span>
        <p className="mt-3 text-sm font-medium text-white/70">No tools available for this task.</p>
        <p className="mt-1 max-w-sm text-xs text-white/40">
          {taskName} isn&apos;t mapped to a tool yet &mdash; subscribe to get notified when one is added.
        </p>
      </div>
    );
  }

  return (
    <div>
      {spotlight && (
        <div className="mb-5 flex items-center gap-3 rounded-xl border border-orange-500/20 bg-gradient-to-r from-orange-500/[0.06] to-fuchsia-500/[0.04] p-4">
          <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-white/5 text-xl ring-1 ring-inset ring-white/10">
            {spotlight.tool.icon}
          </span>
          <div className="min-w-0">
            <p className="text-[11px] font-semibold uppercase tracking-wide text-orange-300">
              Most popular
            </p>
            <p className="truncate text-sm font-semibold text-white">{spotlight.tool.name}</p>
          </div>
        </div>
      )}

      <div className="mb-4 flex flex-wrap gap-2">
        <button
          type="button"
          onClick={() => setFilter(null)}
          className={`rounded-full px-3 py-1.5 text-xs font-medium ring-1 ring-inset transition ${
            filter === null
              ? "bg-white text-black ring-white"
              : "bg-white/[0.03] text-white/60 ring-white/10 hover:bg-white/[0.07]"
          }`}
        >
          All <span className="text-white/40">{items.length}</span>
        </button>
        {useCases.map((useCase) => {
          const count = items.filter((i) => i.useCase === useCase).length;
          return (
            <button
              key={useCase}
              type="button"
              onClick={() => setFilter(useCase)}
              className={`rounded-full px-3 py-1.5 text-xs font-medium ring-1 ring-inset transition ${
                filter === useCase
                  ? "bg-white text-black ring-white"
                  : "bg-white/[0.03] text-white/60 ring-white/10 hover:bg-white/[0.07]"
              }`}
            >
              {useCase} <span className={filter === useCase ? "text-black/50" : "text-white/40"}>{count}</span>
            </button>
          );
        })}
      </div>

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        {filtered.map((item) => (
          <a
            key={item.tool.id}
            href={item.tool.url ?? "#"}
            target={item.tool.url ? "_blank" : undefined}
            rel={item.tool.url ? "noopener noreferrer" : undefined}
            className="flex items-start gap-3 rounded-xl border border-white/10 bg-white/[0.02] p-3.5 transition hover:border-white/20 hover:bg-white/[0.05]"
          >
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-white/5 text-base ring-1 ring-inset ring-white/10">
              {item.tool.icon}
            </span>
            <div className="min-w-0 flex-1">
              <div className="flex items-center justify-between gap-2">
                <p className="truncate text-sm font-semibold text-white">{item.tool.name}</p>
                <PricingBadge pricing={item.tool.pricing} />
              </div>
              <p className="mt-0.5 truncate text-xs text-white/45">{item.tool.tagline}</p>
              <p className="mt-1 text-[11px] text-white/30">Used for {item.useCase}</p>
            </div>
          </a>
        ))}
      </div>
    </div>
  );
}
