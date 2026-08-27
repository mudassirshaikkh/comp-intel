export type StandardLevel =
  | "ENTRY"
  | "JUNIOR"
  | "MID"
  | "SENIOR"
  | "STAFF"
  | "PRINCIPAL"
  | "DISTINGUISHED";

export type Company = {
  id: string;
  name: string;
  normalizedName: string;
  slug: string;
  createdAt: string;
};

export type CompanyLevel = {
  id: string;
  companyId: string;
  name: string;
  standardLevel: StandardLevel;
};

export type Role = {
  id: string;
  title: string;
  category: string;
};

export type SalaryEntry = {
  id: string;
  companyId: string;
  company: Company;
  companyLevelId: string;
  companyLevel: CompanyLevel;
  roleId: string;
  role: Role;
  location: string;
  baseSalary: number;
  bonus: number;
  stock: number;
  totalComp: number;
  yearsOfExperience: number | null;
  createdAt: string;
};

export type SalariesResponse = {
  data: SalaryEntry[];
  pagination: {
    page: number;
    pageSize: number;
    total: number;
    totalPages: number;
  };
};

export type CompanyDetailResponse = {
  company: Company;
  entryCount: number;
  byLevel: {
    standardLevel: StandardLevel;
    count: number;
    avgTotalComp: number | null;
    medianTotalComp: number | null;
    companyLevelNames?: string[];
  }[];
};

export type CompareResponse = {
  role: string | null;
  level: StandardLevel | null;
  results: {
    company: Company;
    count: number;
    avgBase: number | null;
    avgBonus: number | null;
    avgStock: number | null;
    avgTotalComp: number | null;
  }[];
};
