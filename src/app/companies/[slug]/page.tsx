import { notFound } from "next/navigation";
import { getCompanyDetail } from "@/lib/queries";
import { formatINR } from "@/lib/format";
import LevelBadge from "@/components/LevelBadge";

export default async function CompanyDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const detail = await getCompanyDetail(slug);

  if (!detail) notFound();

  const { company, entryCount, byLevel } = detail;
  const maxComp = Math.max(...byLevel.map((l) => l.avgTotalComp ?? 0), 1);

  return (
    <main className="mx-auto w-full max-w-4xl flex-1 px-4 py-8 sm:px-6">
      <div className="mb-8">
        <h1 className="text-2xl font-semibold text-neutral-900">{company.name}</h1>
        <p className="mt-1 text-sm text-neutral-500">
          {entryCount} data point{entryCount === 1 ? "" : "s"} across {byLevel.length} standardized
          level{byLevel.length === 1 ? "" : "s"}
        </p>
      </div>

      <div className="flex flex-col gap-4">
        {byLevel.map((level) => (
          <div key={level.standardLevel} className="rounded-lg border border-neutral-200 bg-white p-4">
            <div className="mb-2 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <LevelBadge level={level.standardLevel} />
                {level.companyLevelNames && (
                  <span className="text-xs text-neutral-400">
                    {level.companyLevelNames.join(", ")}
                  </span>
                )}
              </div>
              <span className="text-xs text-neutral-400">{level.count} entries</span>
            </div>
            <div className="mb-2 h-2 w-full overflow-hidden rounded-full bg-neutral-100">
              <div
                className="h-full rounded-full bg-blue-500"
                style={{ width: `${((level.avgTotalComp ?? 0) / maxComp) * 100}%` }}
              />
            </div>
            <div className="flex justify-between text-sm">
              <span className="text-neutral-600">
                Median: <span className="font-medium text-neutral-900">{formatINR(level.medianTotalComp)}</span>
              </span>
              <span className="text-neutral-600">
                Avg: <span className="font-medium text-neutral-900">{formatINR(level.avgTotalComp)}</span>
              </span>
            </div>
          </div>
        ))}
      </div>
    </main>
  );
}
