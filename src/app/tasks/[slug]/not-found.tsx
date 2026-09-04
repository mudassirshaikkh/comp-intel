import Link from "next/link";

export default function TaskNotFound() {
  return (
    <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-white/10 py-24 text-center">
      <span className="text-3xl">🛸</span>
      <p className="mt-3 text-sm font-medium text-white/70">Task not found</p>
      <p className="mt-1 text-xs text-white/40">It may have been renamed or removed.</p>
      <Link
        href="/tasks"
        className="mt-5 inline-flex items-center rounded-full bg-white/10 px-4 py-1.5 text-xs font-medium text-white transition hover:bg-white/15"
      >
        Back to Tasks
      </Link>
    </div>
  );
}
