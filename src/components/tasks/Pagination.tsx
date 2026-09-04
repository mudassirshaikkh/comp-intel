import Link from "next/link";
import { buildTasksHref, type SearchParamsLike } from "@/lib/tasks/href";

export default function Pagination({
  current,
  page,
  totalPages,
}: {
  current: SearchParamsLike;
  page: number;
  totalPages: number;
}) {
  if (totalPages <= 1) return null;

  const pages = Array.from({ length: totalPages }, (_, i) => i + 1).filter(
    (p) => p === 1 || p === totalPages || Math.abs(p - page) <= 1
  );

  return (
    <nav className="flex items-center justify-center gap-1.5 pt-8" aria-label="Pagination">
      <PageLink current={current} page={page - 1} disabled={page <= 1}>
        ←
      </PageLink>
      {pages.map((p, i) => {
        const prev = pages[i - 1];
        const showEllipsis = prev !== undefined && p - prev > 1;
        return (
          <span key={p} className="flex items-center gap-1.5">
            {showEllipsis && <span className="px-1 text-sm text-white/30">…</span>}
            <PageLink current={current} page={p} isActive={p === page}>
              {p}
            </PageLink>
          </span>
        );
      })}
      <PageLink current={current} page={page + 1} disabled={page >= totalPages}>
        →
      </PageLink>
    </nav>
  );
}

function PageLink({
  current,
  page,
  isActive,
  disabled,
  children,
}: {
  current: SearchParamsLike;
  page: number;
  isActive?: boolean;
  disabled?: boolean;
  children: React.ReactNode;
}) {
  if (disabled) {
    return (
      <span className="flex h-8 min-w-8 items-center justify-center rounded-lg px-2 text-sm text-white/20">
        {children}
      </span>
    );
  }
  return (
    <Link
      href={buildTasksHref(current, { page: String(page) })}
      className={`flex h-8 min-w-8 items-center justify-center rounded-lg px-2 text-sm font-medium transition ${
        isActive
          ? "bg-orange-500/15 text-orange-300 ring-1 ring-inset ring-orange-500/40"
          : "text-white/60 hover:bg-white/[0.06] hover:text-white"
      }`}
    >
      {children}
    </Link>
  );
}
