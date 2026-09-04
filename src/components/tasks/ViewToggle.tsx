import Link from "next/link";
import { buildTasksHref, type SearchParamsLike } from "@/lib/tasks/href";

export default function ViewToggle({
  current,
  active,
}: {
  current: SearchParamsLike;
  active: "list" | "grid";
}) {
  const base = "flex h-8 w-9 items-center justify-center rounded-lg transition";
  return (
    <div className="flex items-center gap-1 rounded-lg bg-white/[0.03] p-1 ring-1 ring-inset ring-white/10">
      <Link
        href={buildTasksHref(current, { view: "list" })}
        aria-label="List view"
        aria-current={active === "list"}
        className={`${base} ${active === "list" ? "bg-white/10 text-white" : "text-white/40 hover:text-white/70"}`}
      >
        <svg viewBox="0 0 16 16" fill="none" className="h-3.5 w-3.5">
          <path d="M2 4h12M2 8h12M2 12h12" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
        </svg>
      </Link>
      <Link
        href={buildTasksHref(current, { view: "grid" })}
        aria-label="Grid view"
        aria-current={active === "grid"}
        className={`${base} ${active === "grid" ? "bg-white/10 text-white" : "text-white/40 hover:text-white/70"}`}
      >
        <svg viewBox="0 0 16 16" fill="none" className="h-3.5 w-3.5">
          <rect x="2" y="2" width="5" height="5" rx="1" stroke="currentColor" strokeWidth="1.5" />
          <rect x="9" y="2" width="5" height="5" rx="1" stroke="currentColor" strokeWidth="1.5" />
          <rect x="2" y="9" width="5" height="5" rx="1" stroke="currentColor" strokeWidth="1.5" />
          <rect x="9" y="9" width="5" height="5" rx="1" stroke="currentColor" strokeWidth="1.5" />
        </svg>
      </Link>
    </div>
  );
}
