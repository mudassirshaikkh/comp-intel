import Link from "next/link";
import { notFound } from "next/navigation";
import { getTaskDetail, getTaskInteractionState } from "@/lib/tasks/queries";
import { getClientId } from "@/lib/tasks/client-id";
import { DifficultyBadge, PricingBadge, CategoryBadge } from "@/components/tasks/Badges";
import ActionBar from "@/components/tasks/ActionBar";
import StatGrid from "@/components/tasks/StatGrid";
import ToolExplorer from "@/components/tasks/ToolExplorer";

export const dynamic = "force-dynamic";

export default async function TaskDetailPage({ params }: PageProps<"/tasks/[slug]">) {
  const { slug } = await params;

  const detail = await getTaskDetail(slug);
  if (!detail) notFound();

  const { task } = detail;
  const clientId = await getClientId();
  const interactions = await getTaskInteractionState(task.id, clientId);

  return (
    <div>
      <Link
        href="/tasks"
        className="mb-6 inline-flex items-center gap-1.5 text-xs font-medium text-white/45 transition hover:text-white"
      >
        <svg viewBox="0 0 16 16" fill="none" className="h-3 w-3">
          <path d="M10 3.5L5 8l5 4.5" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
        Back to Tasks
      </Link>

      <div className="flex flex-col gap-5 border-b border-white/10 pb-6 sm:flex-row sm:items-start sm:justify-between">
        <div className="flex items-start gap-4">
          <span className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-white/5 text-2xl ring-1 ring-inset ring-white/10">
            {task.icon}
          </span>
          <div>
            <h1 className="text-2xl font-semibold tracking-tight text-white sm:text-3xl">
              {task.name}
            </h1>
            <p className="mt-1.5 max-w-xl text-sm text-white/55">{task.tagline}</p>
            <div className="mt-3 flex flex-wrap gap-1.5">
              <CategoryBadge category={task.category} />
              <DifficultyBadge difficulty={task.difficulty} />
              <PricingBadge pricing={task.pricing} />
            </div>
          </div>
        </div>
      </div>

      <div className="border-b border-white/10 py-5">
        <ActionBar
          slug={task.slug}
          initialInteractions={interactions}
          initialCounts={{
            likeCount: task.likeCount,
            saveCount: task.saveCount,
            subscriberCount: task.subscriberCount,
          }}
        />
      </div>

      <div className="py-6">
        <h2 className="mb-2 text-sm font-semibold text-white/80">About this task</h2>
        <p className="max-w-2xl text-sm leading-relaxed text-white/55">{task.description}</p>
      </div>

      <div className="pb-8">
        <StatGrid
          stats={[
            { label: "Tools", value: task.tools.length, icon: "🧰" },
            { label: "Models", value: task.modelsCount, icon: "🧠" },
            { label: "Robots", value: task.robotsCount, icon: "🤖" },
            { label: "Devices", value: task.devicesCount, icon: "📡" },
          ]}
        />
      </div>

      <div className="border-t border-white/10 pt-8">
        <h2 className="mb-4 text-sm font-semibold text-white/80">
          Tools for {task.name}
        </h2>
        <ToolExplorer taskName={task.name} items={task.tools} />
      </div>
    </div>
  );
}
