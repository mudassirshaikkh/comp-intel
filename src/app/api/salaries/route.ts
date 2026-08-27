import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { salaryEntrySchema, salaryQuerySchema } from "@/lib/validation";
import {
  normalizeCompanyName,
  normalizeLocation,
  slugify,
  toDisplayName,
  computeDedupeHash,
} from "@/lib/normalize";
import { Prisma } from "@/generated/prisma/client";

export async function POST(req: NextRequest) {
  const body = await req.json().catch(() => null);
  if (body === null) {
    return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 });
  }

  const parsed = salaryEntrySchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Validation failed", details: parsed.error.flatten() },
      { status: 400 }
    );
  }

  const input = parsed.data;
  const normalizedCompanyName = normalizeCompanyName(input.companyName);
  const displayCompanyName = toDisplayName(input.companyName);
  const location = normalizeLocation(input.location);

  try {
    const entry = await prisma.$transaction(async (tx) => {
      const company = await tx.company.upsert({
        where: { normalizedName: normalizedCompanyName },
        update: {},
        create: {
          name: displayCompanyName,
          normalizedName: normalizedCompanyName,
          slug: slugify(displayCompanyName),
        },
      });

      const companyLevel = await tx.companyLevel.upsert({
        where: {
          companyId_name: {
            companyId: company.id,
            name: input.companyLevelName.trim(),
          },
        },
        update: { standardLevel: input.standardLevel },
        create: {
          companyId: company.id,
          name: input.companyLevelName.trim(),
          standardLevel: input.standardLevel,
        },
      });

      const role = await tx.role.upsert({
        where: { title: toDisplayName(input.roleTitle) },
        update: {},
        create: {
          title: toDisplayName(input.roleTitle),
          category: input.roleCategory,
        },
      });

      const bonus = input.bonus ?? 0;
      const stock = input.stock ?? 0;
      const totalComp = input.baseSalary + bonus + stock;

      const dedupeHash = computeDedupeHash({
        companyId: company.id,
        companyLevelId: companyLevel.id,
        roleId: role.id,
        location,
        baseSalary: input.baseSalary,
        bonus,
        stock,
      });

      const existing = await tx.salaryEntry.findFirst({ where: { dedupeHash } });
      if (existing) {
        throw new DuplicateEntryError();
      }

      return tx.salaryEntry.create({
        data: {
          companyId: company.id,
          companyLevelId: companyLevel.id,
          roleId: role.id,
          location,
          baseSalary: input.baseSalary,
          bonus,
          stock,
          totalComp,
          yearsOfExperience: input.yearsOfExperience,
          dedupeHash,
        },
        include: { company: true, companyLevel: true, role: true },
      });
    });

    return NextResponse.json(entry, { status: 201 });
  } catch (err) {
    if (err instanceof DuplicateEntryError) {
      return NextResponse.json(
        { error: "An identical salary entry already exists" },
        { status: 409 }
      );
    }
    console.error(err);
    return NextResponse.json({ error: "Failed to save salary entry" }, { status: 500 });
  }
}

class DuplicateEntryError extends Error {}

export async function GET(req: NextRequest) {
  const searchParams = Object.fromEntries(req.nextUrl.searchParams);
  const parsed = salaryQuerySchema.safeParse(searchParams);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Invalid query params", details: parsed.error.flatten() },
      { status: 400 }
    );
  }

  const { company, role, level, location, sortBy, order, page, pageSize } = parsed.data;

  const where: Prisma.SalaryEntryWhereInput = {
    ...(company && {
      company: { normalizedName: { contains: normalizeCompanyName(company) } },
    }),
    ...(role && { role: { title: { contains: role, mode: "insensitive" } } }),
    ...(level && { companyLevel: { standardLevel: level } }),
    ...(location && { location: { contains: location, mode: "insensitive" } }),
  };

  const [entries, total] = await Promise.all([
    prisma.salaryEntry.findMany({
      where,
      orderBy: { [sortBy]: order },
      skip: (page - 1) * pageSize,
      take: pageSize,
      include: { company: true, companyLevel: true, role: true },
    }),
    prisma.salaryEntry.count({ where }),
  ]);

  return NextResponse.json({
    data: entries,
    pagination: {
      page,
      pageSize,
      total,
      totalPages: Math.ceil(total / pageSize),
    },
  });
}
