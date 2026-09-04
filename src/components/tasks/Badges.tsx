import { DIFFICULTY_LABELS, PRICING_LABELS } from "@/lib/tasks/constants";

export function DifficultyBadge({ difficulty }: { difficulty: string }) {
  const styles: Record<string, string> = {
    BEGINNER: "bg-emerald-500/10 text-emerald-300 ring-emerald-500/20",
    INTERMEDIATE: "bg-amber-500/10 text-amber-300 ring-amber-500/20",
    ADVANCED: "bg-rose-500/10 text-rose-300 ring-rose-500/20",
  };
  return (
    <span
      className={`inline-flex items-center rounded-full px-2.5 py-1 text-[11px] font-semibold uppercase tracking-wide ring-1 ring-inset ${styles[difficulty] ?? styles.INTERMEDIATE}`}
    >
      {DIFFICULTY_LABELS[difficulty] ?? difficulty}
    </span>
  );
}

export function PricingBadge({ pricing }: { pricing: string }) {
  const styles: Record<string, string> = {
    FREE: "bg-sky-500/10 text-sky-300 ring-sky-500/20",
    FREEMIUM: "bg-violet-500/10 text-violet-300 ring-violet-500/20",
    PAID: "bg-fuchsia-500/10 text-fuchsia-300 ring-fuchsia-500/20",
  };
  return (
    <span
      className={`inline-flex items-center rounded-full px-2.5 py-1 text-[11px] font-semibold uppercase tracking-wide ring-1 ring-inset ${styles[pricing] ?? styles.FREE}`}
    >
      {PRICING_LABELS[pricing] ?? pricing}
    </span>
  );
}

export function CategoryBadge({ category }: { category: string }) {
  return (
    <span className="inline-flex items-center rounded-full bg-white/5 px-2.5 py-1 text-[11px] font-medium text-white/60 ring-1 ring-inset ring-white/10">
      {category}
    </span>
  );
}
