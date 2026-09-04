import Link from "next/link";
import type { TaskListItem } from "@/lib/tasks/queries";
import { DifficultyBadge, PricingBadge } from "./Badges";
import CopyLinkButton from "./CopyLinkButton";

export default function TaskGridCard({ task }: { task: TaskListItem }) {
  return (
    <Link
      href={`/tasks/${task.slug}`}
      className="group relative flex flex-col rounded-2xl border border-white/10 bg-white/[0.02] p-4 transition hover:-translate-y-0.5 hover:border-white/20 hover:bg-white/[0.05]"
    >
      <div className="flex items-start justify-between">
        <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-white/5 text-lg ring-1 ring-inset ring-white/10">
          {task.icon}
        </span>
        <div className="flex items-center gap-1 opacity-0 transition group-hover:opacity-100">
          <CopyLinkButton slug={task.slug} />
        </div>
      </div>

      <div className="mt-3 flex items-center gap-1.5">
        <h3 className="truncate text-[13px] font-semibold text-white group-hover:text-orange-300">
          {task.name}
        </h3>
        {task.featured && (
          <span className="text-[10px] text-orange-400" title="Featured">
            ★
          </span>
        )}
      </div>
      <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-white/45">{task.tagline}</p>

      <div className="mt-3 flex flex-wrap gap-1.5">
        <DifficultyBadge difficulty={task.difficulty} />
        <PricingBadge pricing={task.pricing} />
      </div>

      <div className="mt-4 flex items-center gap-4 border-t border-white/[0.06] pt-3 text-[11px] text-white/40">
        <span>
          <span className="font-medium text-white/70">{task._count.tools}</span> tools
        </span>
        <span>
          <span className="font-medium text-white/70">{task.modelsCount}</span> models
        </span>
        <span className="ml-auto">
          <span className="font-medium text-white/70">{task.likeCount}</span> ♥
        </span>
      </div>
    </Link>
  );
}
