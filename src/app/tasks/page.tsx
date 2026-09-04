import { listTasks } from "@/lib/tasks/queries";
import { taskQuerySchema } from "@/lib/tasks/validation";
import type { SearchParamsLike } from "@/lib/tasks/href";
import SearchBox from "@/components/tasks/SearchBox";
import SortPills from "@/components/tasks/SortPills";
import CategoryChips from "@/components/tasks/CategoryChips";
import ViewToggle from "@/components/tasks/ViewToggle";
import TaskListTable from "@/components/tasks/TaskListTable";
import TaskGridCard from "@/components/tasks/TaskGridCard";
import Pagination from "@/components/tasks/Pagination";

export const dynamic = "force-dynamic";

export default async function TasksPage({ searchParams }: PageProps<"/tasks">) {
  const raw = await searchParams;
  const view = raw.view === "grid" ? "grid" : "list";
  const parsed = taskQuerySchema.safeParse(raw);
  const query = parsed.success
    ? parsed.data
    : taskQuerySchema.parse({});

  const { tasks, pagination } = await listTasks(query);

  const current: SearchParamsLike = {
    q: query.q,
    category: query.category,
    sort: query.sort,
    view,
  };

  return (
    <div>
      <div className="mb-6">
        <h1 className="text-2xl font-semibold tracking-tight text-white sm:text-3xl">
          AI Tasks
        </h1>
        <p className="mt-1.5 max-w-2xl text-sm text-white/50">
          Every job-to-be-done in the AI ecosystem, and the tools, models, robots, and devices that
          solve it &mdash; browse, filter, and drill into one to see what people actually use.
        </p>
      </div>

      <div className="mb-4">
        <SearchBox />
      </div>

      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <SortPills current={current} active={query.sort} />
        <ViewToggle current={current} active={view} />
      </div>

      <div className="mb-6">
        <CategoryChips current={current} active={query.category} />
      </div>

      <div className="mb-3 text-xs text-white/35">
        {pagination.total} task{pagination.total === 1 ? "" : "s"}
        {query.category ? ` in ${query.category}` : ""}
        {query.q ? ` matching “${query.q}”` : ""}
      </div>

      {tasks.length === 0 ? (
        <EmptyState />
      ) : view === "grid" ? (
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {tasks.map((task) => (
            <TaskGridCard key={task.id} task={task} />
          ))}
        </div>
      ) : (
        <TaskListTable tasks={tasks} />
      )}

      <Pagination current={current} page={pagination.page} totalPages={pagination.totalPages} />
    </div>
  );
}

function EmptyState() {
  return (
    <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-white/10 py-20 text-center">
      <span className="text-3xl">🛰️</span>
      <p className="mt-3 text-sm font-medium text-white/70">No tasks match your filters</p>
      <p className="mt-1 text-xs text-white/40">Try a different search term or clear the category filter.</p>
    </div>
  );
}
