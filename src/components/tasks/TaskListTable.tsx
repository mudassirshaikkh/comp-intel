import Link from "next/link";
import type { TaskListItem } from "@/lib/tasks/queries";
import CopyLinkButton from "./CopyLinkButton";

export default function TaskListTable({ tasks }: { tasks: TaskListItem[] }) {
  return (
    <div className="overflow-hidden rounded-2xl border border-white/10">
      <div className="overflow-x-auto">
        <table className="w-full min-w-[640px] border-collapse text-sm">
          <thead>
            <tr className="border-b border-white/10 text-left text-[11px] font-medium uppercase tracking-wider text-white/40">
              <th className="px-5 py-3 font-medium">Task</th>
              <th className="px-4 py-3 text-right font-medium">Tools</th>
              <th className="px-4 py-3 text-right font-medium">Models</th>
              <th className="px-4 py-3 text-right font-medium">Robots</th>
              <th className="px-4 py-3 text-right font-medium">Devices</th>
              <th className="px-4 py-3 text-right font-medium">Actions</th>
            </tr>
          </thead>
          <tbody>
            {tasks.map((task) => (
              <tr key={task.id} className="group border-b border-white/[0.06] last:border-0 hover:bg-white/[0.03]">
                <td className="px-5 py-3.5">
                  <Link href={`/tasks/${task.slug}`} className="flex items-center gap-3">
                    <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-white/5 text-base ring-1 ring-inset ring-white/10">
                      {task.icon}
                    </span>
                    <span className="min-w-0">
                      <span className="flex items-center gap-1.5">
                        <span className="truncate text-[13px] font-semibold text-white group-hover:text-orange-300">
                          {task.name}
                        </span>
                        {task.featured && (
                          <span className="shrink-0 text-[10px] text-orange-400" title="Featured">
                            ★
                          </span>
                        )}
                      </span>
                      <span className="block truncate text-xs text-white/45">{task.tagline}</span>
                    </span>
                  </Link>
                </td>
                <td className="px-4 py-3.5 text-right tabular-nums text-white/70">{task._count.tools}</td>
                <td className="px-4 py-3.5 text-right tabular-nums text-white/70">{task.modelsCount}</td>
                <td className="px-4 py-3.5 text-right tabular-nums text-white/70">{task.robotsCount}</td>
                <td className="px-4 py-3.5 text-right tabular-nums text-white/70">{task.devicesCount}</td>
                <td className="px-4 py-3.5">
                  <div className="flex items-center justify-end gap-1">
                    <CopyLinkButton slug={task.slug} />
                    <Link
                      href={`/tasks/${task.slug}`}
                      className="flex h-7 w-7 items-center justify-center rounded-md text-white/35 transition hover:bg-white/10 hover:text-white"
                      aria-label={`Open ${task.name}`}
                    >
                      <svg viewBox="0 0 16 16" fill="none" className="h-3.5 w-3.5">
                        <path d="M6 3.5L11 8l-5 4.5" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
                      </svg>
                    </Link>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
