"use client";

import { useState } from "react";
import { STANDARD_LEVELS } from "@/lib/validation";
import { STANDARD_LEVEL_LABELS, formatINR } from "@/lib/format";
import type { CompareResponse } from "@/lib/types";

export default function CompareClient({
  companies,
}: {
  companies: { slug: string; name: string }[];
}) {
  const [selected, setSelected] = useState<string[]>([]);
  const [role, setRole] = useState("");
  const [level, setLevel] = useState("");
  const [result, setResult] = useState<CompareResponse | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  function toggle(slug: string) {
    setSelected((prev) =>
      prev.includes(slug)
        ? prev.filter((s) => s !== slug)
        : prev.length < 4
          ? [...prev, slug]
          : prev
    );
  }

  async function handleCompare() {
    if (selected.length < 2) {
      setError("Select at least 2 companies.");
      return;
    }
    setError(null);
    setLoading(true);
    const params = new URLSearchParams();
    params.set("companies", selected.join(","));
    if (role) params.set("role", role);
    if (level) params.set("level", level);

    try {
      const res = await fetch(`/api/compare?${params.toString()}`);
      const data = await res.json();
      if (!res.ok) {
        setError(data.error ?? "Comparison failed");
        setResult(null);
      } else {
        setResult(data);
      }
    } catch {
      setError("Comparison failed. Try again.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="flex flex-col gap-6">
      <div>
        <p className="mb-2 text-sm font-medium text-neutral-700">Companies ({selected.length}/4)</p>
        <div className="flex flex-wrap gap-2">
          {companies.map((c) => (
            <button
              key={c.slug}
              onClick={() => toggle(c.slug)}
              className={`rounded-full border px-3 py-1.5 text-sm ${
                selected.includes(c.slug)
                  ? "border-blue-600 bg-blue-50 text-blue-700"
                  : "border-neutral-300 text-neutral-600 hover:bg-neutral-50"
              }`}
            >
              {c.name}
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
        <input
          type="text"
          placeholder="Role (optional)"
          value={role}
          onChange={(e) => setRole(e.target.value)}
          className="rounded-md border border-neutral-300 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none"
        />
        <select
          value={level}
          onChange={(e) => setLevel(e.target.value)}
          className="rounded-md border border-neutral-300 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none"
        >
          <option value="">All levels</option>
          {STANDARD_LEVELS.map((l) => (
            <option key={l} value={l}>
              {STANDARD_LEVEL_LABELS[l]}
            </option>
          ))}
        </select>
        <button
          onClick={handleCompare}
          disabled={loading}
          className="rounded-md bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700 disabled:opacity-50"
        >
          {loading ? "Comparing…" : "Compare"}
        </button>
      </div>

      {error && <p className="text-sm text-red-600">{error}</p>}

      {result && (
        <div className="overflow-x-auto rounded-lg border border-neutral-200">
          <table className="w-full min-w-[560px] text-left text-sm">
            <thead className="bg-neutral-50 text-neutral-600">
              <tr>
                <th className="px-4 py-2.5 font-medium">Company</th>
                <th className="px-4 py-2.5 font-medium">Data points</th>
                <th className="px-4 py-2.5 font-medium">Avg Base</th>
                <th className="px-4 py-2.5 font-medium">Avg Bonus</th>
                <th className="px-4 py-2.5 font-medium">Avg Stock</th>
                <th className="px-4 py-2.5 font-medium">Avg Total Comp</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-neutral-100">
              {result.results.map((r) => (
                <tr key={r.company.id}>
                  <td className="px-4 py-2.5 font-medium text-neutral-900">{r.company.name}</td>
                  <td className="px-4 py-2.5 text-neutral-700">{r.count}</td>
                  <td className="px-4 py-2.5 text-neutral-700">{formatINR(r.avgBase)}</td>
                  <td className="px-4 py-2.5 text-neutral-700">{formatINR(r.avgBonus)}</td>
                  <td className="px-4 py-2.5 text-neutral-700">{formatINR(r.avgStock)}</td>
                  <td className="px-4 py-2.5 font-semibold text-neutral-900">
                    {formatINR(r.avgTotalComp)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
