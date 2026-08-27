import { listCompanies } from "@/lib/queries";
import CompareClient from "@/components/CompareClient";

export const dynamic = "force-dynamic";

export default async function ComparePage() {
  const companies = await listCompanies();

  return (
    <main className="mx-auto w-full max-w-4xl flex-1 px-4 py-8 sm:px-6">
      <div className="mb-6">
        <h1 className="text-2xl font-semibold text-neutral-900">Compare Compensation</h1>
        <p className="mt-1 text-sm text-neutral-500">
          Pick 2–4 companies and, optionally, a role and standardized level to compare average
          compensation like-for-like.
        </p>
      </div>
      <CompareClient companies={companies.map((c) => ({ slug: c.slug, name: c.name }))} />
    </main>
  );
}
