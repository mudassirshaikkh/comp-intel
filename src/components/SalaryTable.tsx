"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import FilterBar, { Filters } from "./FilterBar";
import LevelBadge from "./LevelBadge";
import { formatINR } from "@/lib/format";
import type { SalariesResponse } from "@/lib/types";

const DEFAULT_FILTERS: Filters = {
  company: "",
  role: "",
  level: "",
  location: "",
  sortBy: "totalComp",
  order: "desc",
};

export default function SalaryTable() {
  const [filters, setFilters] = useState<Filters>(DEFAULT_FILTERS);
  const [page, setPage] = useState(1);
  const [result, setResult] = useState<SalariesResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Reset to page 1 whenever filters change, computed during render
  // (per React's guidance) rather than via a setState-in-effect.
  const [prevFilters, setPrevFilters] = useState(filters);
  if (filters !== prevFilters) {
    setPrevFilters(filters);
    if (page !== 1) setPage(1);
  }

  useEffect(() => {
    const controller = new AbortController();
    const timeout = setTimeout(async () => {
      setLoading(true);
      setError(null);
      const params = new URLSearchParams();
      if (filters.company) params.set("company", filters.company);
      if (filters.role) params.set("role", filters.role);
      if (filters.level) params.set("level", filters.level);
      if (filters.location) params.set("location", filters.location);
      params.set("sortBy", filters.sortBy);
      params.set("order", filters.order);
      params.set("page", String(page));

      try {
        const res = await fetch(`/api/salaries?${params.toString()}`, {
          signal: controller.signal,
        });
        if (!res.ok) throw new Error("Failed to load salaries");
        const data: SalariesResponse = await res.json();
        setResult(data);
      } catch (err) {
        if (!(err instanceof DOMException && err.name === "AbortError")) {
          setError("Couldn't load salary data. Try again.");
        }
      } finally {
        setLoading(false);
      }
    }, 300);

    return () => {
      controller.abort();
      clearTimeout(timeout);
    };
  }, [filters, page]);

  return (
    <div className="flex flex-col gap-4">
      <FilterBar filters={filters} onChange={setFilters} />

      {error && <p className="text-sm text-red-600">{error}</p>}

      <div className="overflow-x-auto rounded-lg border border-neutral-200">
        <table className="w-full min-w-[720px] text-left text-sm">
          <thead className="bg-neutral-50 text-neutral-600">
            <tr>
              <th className="px-4 py-2.5 font-medium">Company</th>
              <th className="px-4 py-2.5 font-medium">Role</th>
              <th className="px-4 py-2.5 font-medium">Level</th>
              <th className="px-4 py-2.5 font-medium">Location</th>
              <th className="px-4 py-2.5 font-medium">Base</th>
              <th className="px-4 py-2.5 font-medium">Bonus</th>
              <th className="px-4 py-2.5 font-medium">Stock</th>
              <th className="px-4 py-2.5 font-medium">Total Comp</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-neutral-100">
            {loading && !result && (
              <tr>
                <td colSpan={8} className="px-4 py-8 text-center text-neutral-400">
                  Loading…
                </td>
              </tr>
            )}
            {result?.data.length === 0 && !loading && (
              <tr>
                <td colSpan={8} className="px-4 py-8 text-center text-neutral-400">
                  No results match your filters.
                </td>
              </tr>
            )}
            {result?.data.map((entry) => (
              <tr key={entry.id} className="hover:bg-neutral-50">
                <td className="px-4 py-2.5 font-medium text-neutral-900">
                  <Link href={`/companies/${entry.company.slug}`} className="hover:text-blue-600">
                    {entry.company.name}
                  </Link>
                </td>
                <td className="px-4 py-2.5 text-neutral-700">{entry.role.title}</td>
                <td className="px-4 py-2.5">
                  <div className="flex flex-col gap-0.5">
                    <LevelBadge level={entry.companyLevel.standardLevel} />
                    <span className="text-xs text-neutral-400">{entry.companyLevel.name}</span>
                  </div>
                </td>
                <td className="px-4 py-2.5 text-neutral-700">{entry.location}</td>
                <td className="px-4 py-2.5 text-neutral-700">{formatINR(entry.baseSalary)}</td>
                <td className="px-4 py-2.5 text-neutral-700">{formatINR(entry.bonus)}</td>
                <td className="px-4 py-2.5 text-neutral-700">{formatINR(entry.stock)}</td>
                <td className="px-4 py-2.5 font-semibold text-neutral-900">
                  {formatINR(entry.totalComp)}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {result && result.pagination.totalPages > 1 && (
        <div className="flex items-center justify-between text-sm text-neutral-600">
          <span>
            Page {result.pagination.page} of {result.pagination.totalPages} ({result.pagination.total}{" "}
            entries)
          </span>
          <div className="flex gap-2">
            <button
              onClick={() => setPage((p) => Math.max(1, p - 1))}
              disabled={page <= 1}
              className="rounded-md border border-neutral-300 px-3 py-1 disabled:opacity-40"
            >
              Previous
            </button>
            <button
              onClick={() => setPage((p) => Math.min(result.pagination.totalPages, p + 1))}
              disabled={page >= result.pagination.totalPages}
              className="rounded-md border border-neutral-300 px-3 py-1 disabled:opacity-40"
            >
              Next
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
