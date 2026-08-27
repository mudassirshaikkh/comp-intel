import SalaryTable from "@/components/SalaryTable";

export default function HomePage() {
  return (
    <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-8 sm:px-6">
      <div className="mb-6">
        <h1 className="text-2xl font-semibold text-neutral-900">Compensation Explorer</h1>
        <p className="mt-1 text-sm text-neutral-500">
          Search structured compensation data by company, role, standardized level, and location.
        </p>
      </div>
      <SalaryTable />
    </main>
  );
}
