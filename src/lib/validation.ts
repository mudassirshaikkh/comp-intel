import { z } from "zod";

export const STANDARD_LEVELS = [
  "ENTRY",
  "JUNIOR",
  "MID",
  "SENIOR",
  "STAFF",
  "PRINCIPAL",
  "DISTINGUISHED",
] as const;

export const ROLE_CATEGORIES = [
  "Engineering",
  "Product",
  "Design",
  "Data",
  "Sales",
  "Marketing",
  "Operations",
] as const;

const MAX_ANNUAL_COMP_COMPONENT = 50_000_000; // sanity ceiling per component, in smallest whole currency unit

export const salaryEntrySchema = z.object({
  companyName: z.string().trim().min(2, "Company name is too short").max(100),
  roleTitle: z.string().trim().min(2, "Role title is too short").max(100),
  roleCategory: z.enum(ROLE_CATEGORIES),
  companyLevelName: z
    .string()
    .trim()
    .min(1, "Level name is required")
    .max(50),
  standardLevel: z.enum(STANDARD_LEVELS),
  location: z.string().trim().min(2, "Location is too short").max(100),
  baseSalary: z
    .number()
    .int("Base salary must be a whole number")
    .positive("Base salary must be greater than 0")
    .max(MAX_ANNUAL_COMP_COMPONENT, "Base salary looks out of range"),
  bonus: z
    .number()
    .int("Bonus must be a whole number")
    .nonnegative("Bonus cannot be negative")
    .max(MAX_ANNUAL_COMP_COMPONENT, "Bonus looks out of range")
    .default(0),
  stock: z
    .number()
    .int("Stock must be a whole number")
    .nonnegative("Stock cannot be negative")
    .max(MAX_ANNUAL_COMP_COMPONENT, "Stock looks out of range")
    .default(0),
  yearsOfExperience: z
    .number()
    .int()
    .nonnegative()
    .max(50)
    .optional(),
});

export type SalaryEntryInput = z.infer<typeof salaryEntrySchema>;

export const salaryQuerySchema = z.object({
  company: z.string().trim().optional(),
  role: z.string().trim().optional(),
  level: z.enum(STANDARD_LEVELS).optional(),
  location: z.string().trim().optional(),
  sortBy: z.enum(["totalComp", "createdAt"]).default("createdAt"),
  order: z.enum(["asc", "desc"]).default("desc"),
  page: z.coerce.number().int().positive().default(1),
  pageSize: z.coerce.number().int().positive().max(100).default(20),
});

export const compareQuerySchema = z.object({
  companies: z
    .string()
    .transform((val) => val.split(",").map((s) => s.trim()).filter(Boolean))
    .pipe(z.array(z.string()).min(2).max(4)),
  role: z.string().trim().optional(),
  level: z.enum(STANDARD_LEVELS).optional(),
});
