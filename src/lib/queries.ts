import { prisma } from "@/lib/prisma";
import { STANDARD_LEVELS } from "@/lib/validation";
import { Prisma } from "@/generated/prisma/client";
import type { StandardLevel } from "@/lib/types";

export async function getCompanyDetail(slug: string) {
  const company = await prisma.company.findUnique({ where: { slug } });
  if (!company) return null;

  const entries = await prisma.salaryEntry.findMany({
    where: { companyId: company.id },
    include: { companyLevel: true, role: true },
  });

  const byLevel = STANDARD_LEVELS.map((level) => {
    const levelEntries = entries.filter((e) => e.companyLevel.standardLevel === level);
    if (levelEntries.length === 0) {
      return { standardLevel: level, count: 0, avgTotalComp: null, medianTotalComp: null };
    }

    const totals = levelEntries.map((e) => e.totalComp).sort((a, b) => a - b);
    const avg = Math.round(totals.reduce((sum, t) => sum + t, 0) / totals.length);
    const mid = Math.floor(totals.length / 2);
    const median =
      totals.length % 2 === 0 ? Math.round((totals[mid - 1] + totals[mid]) / 2) : totals[mid];

    return {
      standardLevel: level,
      count: levelEntries.length,
      avgTotalComp: avg,
      medianTotalComp: median,
      companyLevelNames: [...new Set(levelEntries.map((e) => e.companyLevel.name))],
    };
  }).filter((l) => l.count > 0);

  return { company, entryCount: entries.length, byLevel };
}

export async function getCompareData(
  companySlugs: string[],
  role?: string,
  level?: StandardLevel
) {
  const companies = await prisma.company.findMany({
    where: { slug: { in: companySlugs } },
  });

  if (companies.length < 2) return null;

  const avg = (nums: number[]) => Math.round(nums.reduce((s, n) => s + n, 0) / nums.length);

  const results = await Promise.all(
    companies.map(async (company) => {
      const where: Prisma.SalaryEntryWhereInput = {
        companyId: company.id,
        ...(level && { companyLevel: { standardLevel: level } }),
        ...(role && { role: { title: { contains: role, mode: "insensitive" } } }),
      };

      const entries = await prisma.salaryEntry.findMany({ where });

      if (entries.length === 0) {
        return { company, count: 0, avgBase: null, avgBonus: null, avgStock: null, avgTotalComp: null };
      }

      return {
        company,
        count: entries.length,
        avgBase: avg(entries.map((e) => e.baseSalary)),
        avgBonus: avg(entries.map((e) => e.bonus)),
        avgStock: avg(entries.map((e) => e.stock)),
        avgTotalComp: avg(entries.map((e) => e.totalComp)),
      };
    })
  );

  return { role: role ?? null, level: level ?? null, results };
}

export async function listCompanies() {
  return prisma.company.findMany({ orderBy: { name: "asc" } });
}
