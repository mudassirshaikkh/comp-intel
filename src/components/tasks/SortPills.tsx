import Link from "next/link";
import { TASK_SORTS, TASK_SORT_LABELS, type TaskSort } from "@/lib/tasks/constants";
import { buildTasksHref, type SearchParamsLike } from "@/lib/tasks/href";

const ICONS: Record<TaskSort, string> = {
  trending: "🔥",
  popular: "⭐",
  new: "✨",
  free: "🆓",
  "top-rated": "🏆",
};

export default function SortPills({
  current,
  active,
}: {
  current: SearchParamsLike;
  active: TaskSort;
}) {
  return (
    <div className="flex flex-wrap gap-2">
      {TASK_SORTS.map((sort) => {
        const isActive = sort === active;
        return (
          <Link
            key={sort}
            href={buildTasksHref(current, { sort })}
            className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-medium ring-1 ring-inset transition ${
              isActive
                ? "bg-orange-500/15 text-orange-300 ring-orange-500/40"
                : "bg-white/[0.03] text-white/60 ring-white/10 hover:bg-white/[0.07] hover:text-white/85"
            }`}
          >
            <span aria-hidden>{ICONS[sort]}</span>
            {TASK_SORT_LABELS[sort]}
          </Link>
        );
      })}
    </div>
  );
}
