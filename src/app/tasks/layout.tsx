import TasksBrand from "@/components/tasks/TasksBrand";

export default function TasksLayout({ children }: LayoutProps<"/tasks">) {
  return (
    <div className="min-h-screen w-full bg-black text-white">
      <div
        className="pointer-events-none fixed inset-x-0 top-0 -z-10 h-[420px] bg-[radial-gradient(ellipse_60%_50%_at_50%_-10%,rgba(249,115,22,0.16),transparent)]"
        aria-hidden
      />
      <header className="sticky top-0 z-30 border-b border-white/10 bg-black/80 backdrop-blur-md">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-3 sm:px-6">
          <TasksBrand />
          <p className="hidden text-xs text-white/40 sm:block">
            An AI-directory style module &mdash; visual language inspired by aiorbit.club
          </p>
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-4 pb-24 pt-6 sm:px-6">{children}</main>

      <footer className="border-t border-white/10 py-8">
        <div className="mx-auto max-w-6xl px-4 text-center text-xs text-white/30 sm:px-6">
          Demo module &middot; dummy data &middot; built with Next.js, Prisma &amp; Postgres
        </div>
      </footer>
    </div>
  );
}
