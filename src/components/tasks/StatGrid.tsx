export default function StatGrid({
  stats,
}: {
  stats: { label: string; value: number; icon: string }[];
}) {
  return (
    <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
      {stats.map((stat) => (
        <div
          key={stat.label}
          className="rounded-xl border border-white/10 bg-white/[0.02] p-4 text-center"
        >
          <div className="text-lg" aria-hidden>
            {stat.icon}
          </div>
          <div className="mt-1 text-xl font-semibold tabular-nums text-white">{stat.value}</div>
          <div className="mt-0.5 text-[11px] uppercase tracking-wide text-white/40">{stat.label}</div>
        </div>
      ))}
    </div>
  );
}
