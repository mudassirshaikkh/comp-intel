"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { STANDARD_LEVELS, ROLE_CATEGORIES } from "@/lib/validation";
import { STANDARD_LEVEL_LABELS } from "@/lib/format";

type FormState = {
  companyName: string;
  roleTitle: string;
  roleCategory: string;
  companyLevelName: string;
  standardLevel: string;
  location: string;
  baseSalary: string;
  bonus: string;
  stock: string;
  yearsOfExperience: string;
};

const initialState: FormState = {
  companyName: "",
  roleTitle: "",
  roleCategory: ROLE_CATEGORIES[0],
  companyLevelName: "",
  standardLevel: "",
  location: "",
  baseSalary: "",
  bonus: "",
  stock: "",
  yearsOfExperience: "",
};

export default function SubmitForm() {
  const router = useRouter();
  const [form, setForm] = useState<FormState>(initialState);
  const [errors, setErrors] = useState<Record<string, string[]>>({});
  const [submitting, setSubmitting] = useState(false);
  const [success, setSuccess] = useState(false);
  const [serverError, setServerError] = useState<string | null>(null);

  function set<K extends keyof FormState>(key: K, value: string) {
    setForm((prev) => ({ ...prev, [key]: value }));
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSubmitting(true);
    setErrors({});
    setServerError(null);
    setSuccess(false);

    const payload = {
      companyName: form.companyName,
      roleTitle: form.roleTitle,
      roleCategory: form.roleCategory,
      companyLevelName: form.companyLevelName,
      standardLevel: form.standardLevel,
      location: form.location,
      baseSalary: Number(form.baseSalary),
      bonus: form.bonus ? Number(form.bonus) : undefined,
      stock: form.stock ? Number(form.stock) : undefined,
      yearsOfExperience: form.yearsOfExperience ? Number(form.yearsOfExperience) : undefined,
    };

    try {
      const res = await fetch("/api/salaries", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await res.json();

      if (res.status === 400) {
        setErrors(data.details?.fieldErrors ?? {});
        return;
      }
      if (res.status === 409) {
        setServerError(data.error);
        return;
      }
      if (!res.ok) {
        setServerError(data.error ?? "Something went wrong");
        return;
      }

      setSuccess(true);
      setForm(initialState);
      router.refresh();
    } catch {
      setServerError("Couldn't reach the server. Try again.");
    } finally {
      setSubmitting(false);
    }
  }

  const fieldError = (name: string) => errors[name]?.[0];

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-4">
      <Field label="Company" error={fieldError("companyName")}>
        <input
          required
          value={form.companyName}
          onChange={(e) => set("companyName", e.target.value)}
          className="input"
          placeholder="e.g. Google"
        />
      </Field>

      <div className="grid grid-cols-2 gap-4">
        <Field label="Role title" error={fieldError("roleTitle")}>
          <input
            required
            value={form.roleTitle}
            onChange={(e) => set("roleTitle", e.target.value)}
            className="input"
            placeholder="e.g. Software Engineer"
          />
        </Field>
        <Field label="Role category" error={fieldError("roleCategory")}>
          <select
            value={form.roleCategory}
            onChange={(e) => set("roleCategory", e.target.value)}
            className="input"
          >
            {ROLE_CATEGORIES.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>
        </Field>
      </div>

      <div className="grid grid-cols-2 gap-4">
        <Field label="Internal level name" error={fieldError("companyLevelName")}>
          <input
            required
            value={form.companyLevelName}
            onChange={(e) => set("companyLevelName", e.target.value)}
            className="input"
            placeholder="e.g. L4, SDE II"
          />
        </Field>
        <Field label="Standardized level" error={fieldError("standardLevel")}>
          <select
            required
            value={form.standardLevel}
            onChange={(e) => set("standardLevel", e.target.value)}
            className="input"
          >
            <option value="" disabled>
              Select…
            </option>
            {STANDARD_LEVELS.map((l) => (
              <option key={l} value={l}>
                {STANDARD_LEVEL_LABELS[l]}
              </option>
            ))}
          </select>
        </Field>
      </div>

      <Field label="Location" error={fieldError("location")}>
        <input
          required
          value={form.location}
          onChange={(e) => set("location", e.target.value)}
          className="input"
          placeholder="e.g. Bengaluru"
        />
      </Field>

      <div className="grid grid-cols-3 gap-4">
        <Field label="Base salary (₹/yr)" error={fieldError("baseSalary")}>
          <input
            required
            type="number"
            min={1}
            value={form.baseSalary}
            onChange={(e) => set("baseSalary", e.target.value)}
            className="input"
          />
        </Field>
        <Field label="Bonus (₹/yr)" error={fieldError("bonus")}>
          <input
            type="number"
            min={0}
            value={form.bonus}
            onChange={(e) => set("bonus", e.target.value)}
            className="input"
            placeholder="0"
          />
        </Field>
        <Field label="Stock (₹/yr)" error={fieldError("stock")}>
          <input
            type="number"
            min={0}
            value={form.stock}
            onChange={(e) => set("stock", e.target.value)}
            className="input"
            placeholder="0"
          />
        </Field>
      </div>

      <Field label="Years of experience (optional)" error={fieldError("yearsOfExperience")}>
        <input
          type="number"
          min={0}
          max={50}
          value={form.yearsOfExperience}
          onChange={(e) => set("yearsOfExperience", e.target.value)}
          className="input"
        />
      </Field>

      {serverError && <p className="text-sm text-red-600">{serverError}</p>}
      {success && <p className="text-sm text-green-600">Submitted. Thanks for contributing.</p>}

      <button
        type="submit"
        disabled={submitting}
        className="mt-2 rounded-md bg-blue-600 px-4 py-2.5 text-sm font-medium text-white hover:bg-blue-700 disabled:opacity-50"
      >
        {submitting ? "Submitting…" : "Submit"}
      </button>
    </form>
  );
}

function Field({
  label,
  error,
  children,
}: {
  label: string;
  error?: string;
  children: React.ReactNode;
}) {
  return (
    <label className="flex flex-col gap-1 text-sm">
      <span className="font-medium text-neutral-700">{label}</span>
      {children}
      {error && <span className="text-xs text-red-600">{error}</span>}
    </label>
  );
}
