"use client";

import { STANDARD_LEVELS } from "@/lib/validation";
import { STANDARD_LEVEL_LABELS } from "@/lib/format";

export type Filters = {
  company: string;
  role: string;
  level: string;
  location: string;
  sortBy: "totalComp" | "createdAt";
  order: "asc" | "desc";
};

export default function FilterBar({
  filters,
  onChange,
}: {
  filters: Filters;
  onChange: (next: Filters) => void;
}) {
  function set<K extends keyof Filters>(key: K, value: Filters[K]) {
    onChange({ ...filters, [key]: value });
  }

  return (
    <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
      <input
        type="text"
        placeholder="Company"
        value={filters.company}
        onChange={(e) => set("company", e.target.value)}
        className="col-span-2 rounded-md border border-neutral-300 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none sm:col-span-1"
      />
      <input
        type="text"
        placeholder="Role"
        value={filters.role}
        onChange={(e) => set("role", e.target.value)}
        className="rounded-md border border-neutral-300 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none"
      />
      <input
        type="text"
        placeholder="Location"
        value={filters.location}
        onChange={(e) => set("location", e.target.value)}
        className="rounded-md border border-neutral-300 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none"
      />
      <select
        value={filters.level}
        onChange={(e) => set("level", e.target.value)}
        className="rounded-md border border-neutral-300 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none"
      >
        <option value="">All levels</option>
        {STANDARD_LEVELS.map((level) => (
          <option key={level} value={level}>
            {STANDARD_LEVEL_LABELS[level]}
          </option>
        ))}
      </select>
      <select
        value={filters.sortBy}
        onChange={(e) => set("sortBy", e.target.value as Filters["sortBy"])}
        className="rounded-md border border-neutral-300 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none"
      >
        <option value="totalComp">Sort: Total Comp</option>
        <option value="createdAt">Sort: Newest</option>
      </select>
      <select
        value={filters.order}
        onChange={(e) => set("order", e.target.value as Filters["order"])}
        className="rounded-md border border-neutral-300 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none"
      >
        <option value="desc">Descending</option>
        <option value="asc">Ascending</option>
      </select>
    </div>
  );
}
