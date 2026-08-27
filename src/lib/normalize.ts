import { createHash } from "crypto";

const LEGAL_SUFFIXES = [
  "pvt ltd",
  "private limited",
  "ltd",
  "limited",
  "inc",
  "incorporated",
  "corp",
  "corporation",
  "llc",
  "llp",
  "co",
];

/**
 * Collapses distinct spellings of the same company ("Google Inc.", "google",
 * "Google  LLC") onto one lookup key, so submissions don't fragment into
 * duplicate Company rows.
 */
export function normalizeCompanyName(raw: string): string {
  let name = raw.trim().toLowerCase().replace(/[.,]/g, "").replace(/\s+/g, " ");

  for (const suffix of LEGAL_SUFFIXES) {
    const pattern = new RegExp(`\\s${suffix}$`);
    if (pattern.test(name)) {
      name = name.replace(pattern, "");
      break;
    }
  }

  return name.trim();
}

export function toDisplayName(raw: string): string {
  return raw.trim().replace(/\s+/g, " ");
}

export function normalizeLocation(raw: string): string {
  return raw
    .trim()
    .replace(/\s+/g, " ")
    .split(" ")
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1).toLowerCase())
    .join(" ");
}

export function slugify(name: string): string {
  return name
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");
}

/**
 * Hashes the normalized submission tuple so an accidental exact resubmit
 * (e.g. a double-click on Submit) can be rejected instead of silently
 * skewing aggregates.
 */
export function computeDedupeHash(input: {
  companyId: string;
  companyLevelId: string;
  roleId: string;
  location: string;
  baseSalary: number;
  bonus: number;
  stock: number;
}): string {
  const key = [
    input.companyId,
    input.companyLevelId,
    input.roleId,
    normalizeLocation(input.location),
    input.baseSalary,
    input.bonus,
    input.stock,
  ].join("|");

  return createHash("sha256").update(key).digest("hex");
}
