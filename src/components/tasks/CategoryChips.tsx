import Link from "next/link";
import { TASK_CATEGORIES } from "@/lib/tasks/constants";
import { buildTasksHref, type SearchParamsLike } from "@/lib/tasks/href";

export default function CategoryChips({
  current,
  active,
}: {
  current: SearchParamsLike;
  active?: string;
}) {
  return (
    <div className="-mx-1 flex gap-2 overflow-x-auto px-1 pb-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
      <Link
        href={buildTasksHref(current, { category: undefined })}
        className={`shrink-0 rounded-full px-3.5 py-1.5 text-xs font-medium ring-1 ring-inset transition ${
          !active
            ? "bg-white text-black ring-white"
            : "bg-white/[0.03] text-white/60 ring-white/10 hover:bg-white/[0.07] hover:text-white/85"
        }`}
      >
        All
      </Link>
      {TASK_CATEGORIES.map((category) => {
        const isActive = category === active;
        return (
          <Link
            key={category}
            href={buildTasksHref(current, { category })}
            className={`shrink-0 rounded-full px-3.5 py-1.5 text-xs font-medium ring-1 ring-inset transition ${
              isActive
                ? "bg-white text-black ring-white"
                : "bg-white/[0.03] text-white/60 ring-white/10 hover:bg-white/[0.07] hover:text-white/85"
            }`}
          >
            {category}
          </Link>
        );
      })}
    </div>
  );
}
