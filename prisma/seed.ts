import { PrismaClient } from "../src/generated/prisma/client";
import { PrismaPg } from "@prisma/adapter-pg";
import {
  normalizeCompanyName,
  slugify,
  computeDedupeHash,
} from "../src/lib/normalize";

const adapter = new PrismaPg({ connectionString: process.env.DATABASE_URL });
const prisma = new PrismaClient({ adapter });

const ROLES = [
  { title: "Software Engineer", category: "Engineering" },
  { title: "Senior Software Engineer", category: "Engineering" },
  { title: "Data Scientist", category: "Data" },
  { title: "Product Manager", category: "Product" },
  { title: "UX Designer", category: "Design" },
];

type LevelSeed = {
  name: string;
  standardLevel:
    | "ENTRY"
    | "JUNIOR"
    | "MID"
    | "SENIOR"
    | "STAFF"
    | "PRINCIPAL"
    | "DISTINGUISHED";
  baseRange: [number, number];
  bonusPct: number;
  stockRange: [number, number];
};

type CompanySeed = {
  name: string;
  levels: LevelSeed[];
};

// Base ranges are annual INR. Each company uses its own internal level
// names, mapped onto the shared StandardLevel scale — this mapping is the
// whole point of the "levels matter more than job titles" data model.
const COMPANIES: CompanySeed[] = [
  {
    name: "Google",
    levels: [
      { name: "L3", standardLevel: "ENTRY", baseRange: [1800000, 2200000], bonusPct: 0.1, stockRange: [500000, 900000] },
      { name: "L4", standardLevel: "MID", baseRange: [2800000, 3400000], bonusPct: 0.15, stockRange: [1200000, 2000000] },
      { name: "L5", standardLevel: "SENIOR", baseRange: [4000000, 4800000], bonusPct: 0.2, stockRange: [2500000, 4000000] },
      { name: "L6", standardLevel: "STAFF", baseRange: [5500000, 6500000], bonusPct: 0.25, stockRange: [5000000, 8000000] },
    ],
  },
  {
    name: "Amazon",
    levels: [
      { name: "SDE I", standardLevel: "ENTRY", baseRange: [1600000, 2000000], bonusPct: 0.05, stockRange: [400000, 700000] },
      { name: "SDE II", standardLevel: "MID", baseRange: [2500000, 3000000], bonusPct: 0.08, stockRange: [900000, 1500000] },
      { name: "SDE III", standardLevel: "SENIOR", baseRange: [3600000, 4300000], bonusPct: 0.1, stockRange: [2000000, 3200000] },
      { name: "Principal SDE", standardLevel: "PRINCIPAL", baseRange: [5800000, 7000000], bonusPct: 0.12, stockRange: [6000000, 9000000] },
    ],
  },
  {
    name: "Microsoft",
    levels: [
      { name: "59", standardLevel: "ENTRY", baseRange: [1700000, 2100000], bonusPct: 0.1, stockRange: [400000, 800000] },
      { name: "62", standardLevel: "MID", baseRange: [2700000, 3200000], bonusPct: 0.15, stockRange: [1000000, 1700000] },
      { name: "63", standardLevel: "SENIOR", baseRange: [3800000, 4500000], bonusPct: 0.18, stockRange: [2200000, 3400000] },
      { name: "64", standardLevel: "STAFF", baseRange: [5200000, 6200000], bonusPct: 0.2, stockRange: [4500000, 7000000] },
    ],
  },
  {
    name: "Flipkart",
    levels: [
      { name: "SDE1", standardLevel: "ENTRY", baseRange: [1500000, 1900000], bonusPct: 0.05, stockRange: [200000, 500000] },
      { name: "SDE2", standardLevel: "MID", baseRange: [2300000, 2800000], bonusPct: 0.08, stockRange: [500000, 900000] },
      { name: "SDE3", standardLevel: "SENIOR", baseRange: [3400000, 4000000], bonusPct: 0.1, stockRange: [1000000, 1800000] },
    ],
  },
  {
    name: "Razorpay",
    levels: [
      { name: "Member of Technical Staff 1", standardLevel: "ENTRY", baseRange: [1400000, 1800000], bonusPct: 0.05, stockRange: [150000, 400000] },
      { name: "Member of Technical Staff 2", standardLevel: "MID", baseRange: [2200000, 2700000], bonusPct: 0.08, stockRange: [400000, 800000] },
      { name: "Senior MTS", standardLevel: "SENIOR", baseRange: [3200000, 3800000], bonusPct: 0.1, stockRange: [900000, 1600000] },
    ],
  },
  {
    name: "Zoho",
    levels: [
      { name: "Member Technical Staff", standardLevel: "ENTRY", baseRange: [900000, 1300000], bonusPct: 0.05, stockRange: [0, 0] },
      { name: "Senior MTS", standardLevel: "MID", baseRange: [1600000, 2100000], bonusPct: 0.08, stockRange: [0, 0] },
      { name: "Principal Engineer", standardLevel: "SENIOR", baseRange: [2600000, 3200000], bonusPct: 0.1, stockRange: [0, 0] },
    ],
  },
];

const LOCATIONS = ["Bengaluru", "Hyderabad", "Pune", "Gurugram", "Mumbai", "Remote"];

function randomInt(min: number, max: number): number {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

function pick<T>(arr: T[]): T {
  return arr[randomInt(0, arr.length - 1)];
}

async function main() {
  console.log("Seeding roles...");
  const roleRecords = await Promise.all(
    ROLES.map((r) =>
      prisma.role.upsert({
        where: { title: r.title },
        update: {},
        create: r,
      })
    )
  );

  console.log("Seeding companies + levels...");
  for (const companySeed of COMPANIES) {
    const normalizedName = normalizeCompanyName(companySeed.name);
    const company = await prisma.company.upsert({
      where: { normalizedName },
      update: {},
      create: {
        name: companySeed.name,
        normalizedName,
        slug: slugify(companySeed.name),
      },
    });

    const levelRecords = await Promise.all(
      companySeed.levels.map((lvl) =>
        prisma.companyLevel.upsert({
          where: { companyId_name: { companyId: company.id, name: lvl.name } },
          update: { standardLevel: lvl.standardLevel },
          create: {
            companyId: company.id,
            name: lvl.name,
            standardLevel: lvl.standardLevel,
          },
        })
      )
    );

    console.log(`Seeding salary entries for ${companySeed.name}...`);
    const entriesPerLevel = 6;
    for (let i = 0; i < companySeed.levels.length; i++) {
      const levelSeed = companySeed.levels[i];
      const levelRecord = levelRecords[i];

      for (let j = 0; j < entriesPerLevel; j++) {
        const role = pick(roleRecords);
        const location = pick(LOCATIONS);
        const baseSalary = randomInt(levelSeed.baseRange[0], levelSeed.baseRange[1]);
        const bonus = Math.round(baseSalary * levelSeed.bonusPct * (0.7 + Math.random() * 0.6));
        const stock = randomInt(levelSeed.stockRange[0], levelSeed.stockRange[1]);
        const totalComp = baseSalary + bonus + stock;

        const dedupeHash = computeDedupeHash({
          companyId: company.id,
          companyLevelId: levelRecord.id,
          roleId: role.id,
          location,
          baseSalary,
          bonus,
          stock,
        });

        const existing = await prisma.salaryEntry.findFirst({ where: { dedupeHash } });
        if (existing) continue;

        await prisma.salaryEntry.create({
          data: {
            companyId: company.id,
            companyLevelId: levelRecord.id,
            roleId: role.id,
            location,
            baseSalary,
            bonus,
            stock,
            totalComp,
            yearsOfExperience: randomInt(0, 12),
            dedupeHash,
          },
        });
      }
    }
  }

  const count = await prisma.salaryEntry.count();
  console.log(`Done. ${count} salary entries in the database.`);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
