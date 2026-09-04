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

  await seedTasks();
}

// ── Tasks module ──

type ToolSeed = {
  name: string;
  tagline: string;
  icon: string;
  pricing: "FREE" | "FREEMIUM" | "PAID";
  url: string;
};

const TOOLS: ToolSeed[] = [
  { name: "Cursor", tagline: "AI-native code editor built on VS Code", icon: "🖱️", pricing: "FREEMIUM", url: "https://cursor.com" },
  { name: "GitHub Copilot", tagline: "AI pair programmer inside your IDE", icon: "🐙", pricing: "PAID", url: "https://github.com/features/copilot" },
  { name: "Claude", tagline: "Anthropic's assistant for reasoning and code", icon: "🟠", pricing: "FREEMIUM", url: "https://claude.ai" },
  { name: "ChatGPT", tagline: "OpenAI's general-purpose chat assistant", icon: "💬", pricing: "FREEMIUM", url: "https://chatgpt.com" },
  { name: "Notion AI", tagline: "Writing and planning assistant inside Notion", icon: "📓", pricing: "PAID", url: "https://notion.so" },
  { name: "Perplexity", tagline: "Answer engine with cited web sources", icon: "🔎", pricing: "FREEMIUM", url: "https://perplexity.ai" },
  { name: "Midjourney", tagline: "Text-to-image generation", icon: "🎨", pricing: "PAID", url: "https://midjourney.com" },
  { name: "Runway", tagline: "AI video generation and editing", icon: "🎬", pricing: "FREEMIUM", url: "https://runwayml.com" },
  { name: "ElevenLabs", tagline: "AI voice generation and cloning", icon: "🔊", pricing: "FREEMIUM", url: "https://elevenlabs.io" },
  { name: "Zapier AI", tagline: "Automate workflows across apps with AI", icon: "⚡", pricing: "FREEMIUM", url: "https://zapier.com" },
  { name: "Jasper", tagline: "AI copywriting for marketing teams", icon: "✍️", pricing: "PAID", url: "https://jasper.ai" },
  { name: "Gamma", tagline: "AI-generated decks and one-pagers", icon: "📊", pricing: "FREEMIUM", url: "https://gamma.app" },
  { name: "Linear AI", tagline: "AI triage and summaries for issue tracking", icon: "📐", pricing: "PAID", url: "https://linear.app" },
  { name: "Datadog AI", tagline: "AI-assisted observability and incident response", icon: "🐶", pricing: "PAID", url: "https://datadoghq.com" },
  { name: "Snyk", tagline: "AI-assisted vulnerability scanning", icon: "🛡️", pricing: "FREEMIUM", url: "https://snyk.io" },
];

type TaskSeed = {
  name: string;
  tagline: string;
  description: string;
  category: string;
  icon: string;
  difficulty: "BEGINNER" | "INTERMEDIATE" | "ADVANCED";
  pricing: "FREE" | "FREEMIUM" | "PAID";
  modelsCount: number;
  robotsCount: number;
  devicesCount: number;
  featured?: boolean;
  useCases?: string[];
};

const TASKS: TaskSeed[] = [
  { name: "Capacity Plan", tagline: "Estimate capacity needs from traffic projections.", description: "Turn traffic and growth projections into concrete infrastructure capacity plans — compute, storage, and headroom targets your team can actually budget against.", category: "Coding", icon: "📋", difficulty: "ADVANCED", pricing: "PAID", modelsCount: 9, robotsCount: 0, devicesCount: 0, featured: true, useCases: ["Code completion", "App building", "Debugging", "Code review", "Terminal agents", "Test generation"] },
  { name: "Export Excel", tagline: "Produce Excel exports for ops and finance teams.", description: "Generate clean, formula-safe Excel exports from application data for finance and ops workflows.", category: "Data Analysis", icon: "📗", difficulty: "INTERMEDIATE", pricing: "FREEMIUM", modelsCount: 9, robotsCount: 0, devicesCount: 0 },
  { name: "Tax Notes", tagline: "Organize expense notes for accountant handoff.", description: "Collect and structure expense notes and receipts into a clean handoff package for your accountant.", category: "Productivity", icon: "🧾", difficulty: "BEGINNER", pricing: "FREE", modelsCount: 9, robotsCount: 0, devicesCount: 0 },
  { name: "Workout Plans", tagline: "Generate fitness plans from goals and constraints.", description: "Build a personalized workout plan from goals, equipment, and time constraints.", category: "Productivity", icon: "🏋️", difficulty: "BEGINNER", pricing: "FREE", modelsCount: 9, robotsCount: 0, devicesCount: 0 },
  { name: "DNS Records", tagline: "Plan DNS records for domains, mail, and verification.", description: "Plan out DNS records needed for a domain — mail, verification, and CDN records included.", category: "Website Building", icon: "🌐", difficulty: "INTERMEDIATE", pricing: "FREE", modelsCount: 9, robotsCount: 0, devicesCount: 0 },
  { name: "Travel Itinerary", tagline: "Build day-by-day trip plans with logistics notes.", description: "Assemble a day-by-day travel itinerary complete with logistics and booking notes.", category: "Productivity", icon: "🗺️", difficulty: "BEGINNER", pricing: "FREE", modelsCount: 9, robotsCount: 0, devicesCount: 0 },
  { name: "FAQ Schema", tagline: "Create FAQ content suitable for rich results.", description: "Draft FAQ content structured for search engine rich results.", category: "Website Building", icon: "❓", difficulty: "BEGINNER", pricing: "FREE", modelsCount: 9, robotsCount: 0, devicesCount: 0 },
  { name: "Score Leads", tagline: "Rank inbound leads by likelihood to convert.", description: "Rank inbound leads by conversion likelihood using firmographic and behavioral signals.", category: "Marketing", icon: "📈", difficulty: "INTERMEDIATE", pricing: "PAID", modelsCount: 9, robotsCount: 0, devicesCount: 0, useCases: ["Lead enrichment", "Scoring models", "CRM sync"] },
  { name: "Score Resumes", tagline: "Rank applicants against a job description.", description: "Rank candidate resumes against a job description with explainable scoring criteria.", category: "Productivity", icon: "📄", difficulty: "INTERMEDIATE", pricing: "PAID", modelsCount: 9, robotsCount: 0, devicesCount: 0, featured: true, useCases: ["Resume parsing", "Rubric scoring", "Bias review"] },
  { name: "Rate Plans", tagline: "Design API tiers, quotas, and overage rules.", description: "Design tiered API pricing with quotas, rate limits, and overage rules.", category: "Coding", icon: "💳", difficulty: "ADVANCED", pricing: "PAID", modelsCount: 9, robotsCount: 0, devicesCount: 0 },
  { name: "Audit Logs", tagline: "Record sensitive actions for compliance review.", description: "Design an audit log schema that records sensitive actions for compliance review.", category: "Coding", icon: "🗂️", difficulty: "ADVANCED", pricing: "PAID", modelsCount: 9, robotsCount: 0, devicesCount: 0 },
  { name: "Prompt Library", tagline: "Organize reusable prompts for teams and workflows.", description: "Build a shared, versioned library of reusable prompts for teams and workflows.", category: "Productivity", icon: "📚", difficulty: "BEGINNER", pricing: "FREE", modelsCount: 9, robotsCount: 0, devicesCount: 0 },
  { name: "Microcopy", tagline: "Craft button labels, empty states, and error messages.", description: "Write concise, on-brand microcopy for buttons, empty states, and error messages.", category: "Content Creation", icon: "🔤", difficulty: "BEGINNER", pricing: "FREE", modelsCount: 9, robotsCount: 0, devicesCount: 0 },
  { name: "CDN Caching", tagline: "Configure CDN caching rules for static assets.", description: "Configure caching rules and invalidation strategy for static assets at the CDN edge.", category: "Coding", icon: "🛰️", difficulty: "ADVANCED", pricing: "FREE", modelsCount: 9, robotsCount: 0, devicesCount: 0 },
  { name: "Survey Questions", tagline: "Write surveys that reduce bias and improve response quality.", description: "Write survey questions engineered to reduce bias and improve response quality.", category: "Research", icon: "📝", difficulty: "INTERMEDIATE", pricing: "FREE", modelsCount: 9, robotsCount: 0, devicesCount: 0 },
  { name: "RAG Pipelines", tagline: "Connect documents to retrieval-augmented generation flows.", description: "Wire up a retrieval-augmented generation pipeline connecting your documents to an LLM.", category: "Coding", icon: "🔗", difficulty: "ADVANCED", pricing: "PAID", modelsCount: 9, robotsCount: 0, devicesCount: 0, useCases: ["Chunking strategy", "Embedding models", "Reranking", "Eval sets"] },
  { name: "Retry Policies", tagline: "Define backoff and dead-letter strategies for jobs.", description: "Define retry, backoff, and dead-letter-queue strategies for background jobs.", category: "Coding", icon: "🔁", difficulty: "ADVANCED", pricing: "FREE", modelsCount: 9, robotsCount: 0, devicesCount: 0 },
  { name: "Personalization", tagline: "Tailor content or product suggestions per user.", description: "Design a personalization layer that tailors content or product suggestions per user.", category: "Marketing", icon: "🎯", difficulty: "ADVANCED", pricing: "PAID", modelsCount: 9, robotsCount: 0, devicesCount: 0 },
  { name: "Admin Panels", tagline: "Create internal admin tools for ops teams.", description: "Scaffold an internal admin panel for ops teams to manage records and run actions.", category: "Coding", icon: "🛠️", difficulty: "INTERMEDIATE", pricing: "FREEMIUM", modelsCount: 9, robotsCount: 0, devicesCount: 0 },
  { name: "Coaching Feedback", tagline: "Turn call reviews into coachable feedback notes.", description: "Turn recorded call reviews into structured, coachable feedback notes for reps.", category: "Customer Support", icon: "🎧", difficulty: "INTERMEDIATE", pricing: "PAID", modelsCount: 9, robotsCount: 0, devicesCount: 0 },
  { name: "Meeting Follow-Up", tagline: "Draft follow-up emails with owners and deadlines.", description: "Draft meeting follow-up emails with clear owners and deadlines from the transcript.", category: "Productivity", icon: "✉️", difficulty: "BEGINNER", pricing: "FREE", modelsCount: 9, robotsCount: 0, devicesCount: 0 },
  { name: "Cite Sources", tagline: "Format citations and bibliographies consistently.", description: "Format citations and bibliographies consistently across a research document.", category: "Research", icon: "📖", difficulty: "BEGINNER", pricing: "FREE", modelsCount: 9, robotsCount: 0, devicesCount: 0 },
  { name: "CRM Emails", tagline: "Write CRM templates for lifecycle stages.", description: "Write lifecycle-stage email templates for a CRM sequence.", category: "Marketing", icon: "📧", difficulty: "BEGINNER", pricing: "FREE", modelsCount: 9, robotsCount: 0, devicesCount: 0 },
  { name: "Legal Summaries", tagline: "Summarize contracts into plain-language highlights.", description: "Summarize long contracts into plain-language highlights and flagged clauses.", category: "Research", icon: "⚖️", difficulty: "INTERMEDIATE", pricing: "PAID", modelsCount: 9, robotsCount: 0, devicesCount: 0 },
  { name: "Recommendations", tagline: "Design recommender pipelines for products or content.", description: "Design a recommender pipeline for surfacing relevant products or content.", category: "Data Analysis", icon: "🧭", difficulty: "ADVANCED", pricing: "PAID", modelsCount: 9, robotsCount: 0, devicesCount: 0 },
  { name: "Project Plans", tagline: "Break goals into milestones, tasks, and timelines.", description: "Break a high-level goal into milestones, tasks, and a realistic timeline.", category: "Productivity", icon: "🧩", difficulty: "BEGINNER", pricing: "FREE", modelsCount: 9, robotsCount: 0, devicesCount: 0 },
  { name: "Extract Entities", tagline: "Pull people, orgs, dates, and products from unstructured text.", description: "Extract people, organizations, dates, and products from unstructured text.", category: "Data Analysis", icon: "🧬", difficulty: "INTERMEDIATE", pricing: "FREEMIUM", modelsCount: 9, robotsCount: 0, devicesCount: 0 },
  { name: "Vuln Scan", tagline: "Review code and dependencies for common security issues.", description: "Scan code and dependencies for common vulnerability classes before release.", category: "Coding", icon: "🔒", difficulty: "ADVANCED", pricing: "FREEMIUM", modelsCount: 9, robotsCount: 0, devicesCount: 0, featured: true, useCases: ["Dependency scanning", "SAST", "Secrets detection", "Fix suggestions"] },
  { name: "Prompt Evals", tagline: "Design eval sets to score prompt and model quality.", description: "Design an eval set to score prompt and model quality across regressions.", category: "Coding", icon: "🧪", difficulty: "ADVANCED", pricing: "PAID", modelsCount: 9, robotsCount: 0, devicesCount: 0 },
  { name: "Interview Questions", tagline: "Create role-specific interview questions and rubrics.", description: "Create role-specific interview questions with grading rubrics for consistency.", category: "Productivity", icon: "🗣️", difficulty: "INTERMEDIATE", pricing: "FREE", modelsCount: 9, robotsCount: 0, devicesCount: 0 },
  { name: "Recipe Ideas", tagline: "Create recipes from ingredients, diets, or cuisine goals.", description: "Generate recipes from available ingredients, dietary constraints, or cuisine goals.", category: "Productivity", icon: "🍳", difficulty: "BEGINNER", pricing: "FREE", modelsCount: 9, robotsCount: 0, devicesCount: 0 },
  { name: "SSL Certs", tagline: "Set up TLS certificates and HTTPS redirects.", description: "Set up TLS certificates and configure HTTPS redirects for a domain.", category: "Website Building", icon: "🔐", difficulty: "INTERMEDIATE", pricing: "FREE", modelsCount: 9, robotsCount: 0, devicesCount: 0 },
  { name: "Comparison Table", tagline: "Compare products or tools in structured tables.", description: "Build structured comparison tables for products or tools.", category: "Content Creation", icon: "📊", difficulty: "BEGINNER", pricing: "FREE", modelsCount: 9, robotsCount: 0, devicesCount: 0 },
  { name: "Flaky Tests", tagline: "Diagnose and stabilize intermittently failing tests.", description: "Diagnose and stabilize intermittently failing tests in a CI suite.", category: "Coding", icon: "🧵", difficulty: "ADVANCED", pricing: "FREEMIUM", modelsCount: 9, robotsCount: 0, devicesCount: 0 },
  { name: "Sentiment Analysis", tagline: "Classify sentiment in reviews, tickets, or social posts.", description: "Classify sentiment across reviews, support tickets, or social posts at scale.", category: "Data Analysis", icon: "💭", difficulty: "INTERMEDIATE", pricing: "FREEMIUM", modelsCount: 9, robotsCount: 0, devicesCount: 0 },
  { name: "Email Triage", tagline: "Sort and draft replies for inbound email queues.", description: "Sort inbound email by intent and draft first-pass replies for a support queue.", category: "Customer Support", icon: "📥", difficulty: "INTERMEDIATE", pricing: "PAID", modelsCount: 9, robotsCount: 0, devicesCount: 0, featured: true, useCases: ["Intent classification", "Reply drafting", "Priority routing"] },
  { name: "Mock APIs", tagline: "Generate mock API responses for frontend development.", description: "Generate realistic mock API responses so frontend work can proceed ahead of the backend.", category: "Coding", icon: "🧱", difficulty: "BEGINNER", pricing: "FREE", modelsCount: 9, robotsCount: 0, devicesCount: 0 },
  { name: "Dashboards", tagline: "Design admin or analytics dashboards with charts and filters.", description: "Design admin or analytics dashboards with charts, filters, and drill-downs.", category: "Data Analysis", icon: "📉", difficulty: "INTERMEDIATE", pricing: "FREEMIUM", modelsCount: 9, robotsCount: 0, devicesCount: 0 },
  { name: "Explain Code", tagline: "Map architecture and explain how unfamiliar code works.", description: "Map out unfamiliar architecture and explain how a codebase actually works.", category: "Coding", icon: "🧭", difficulty: "INTERMEDIATE", pricing: "FREE", modelsCount: 9, robotsCount: 0, devicesCount: 0, useCases: ["Codebase mapping", "Call-graph tracing", "Onboarding docs"] },
  { name: "Incident Triage", tagline: "Summarize incidents and propose immediate mitigations.", description: "Summarize live incidents and propose immediate mitigations for on-call.", category: "Coding", icon: "🚨", difficulty: "ADVANCED", pricing: "PAID", modelsCount: 9, robotsCount: 0, devicesCount: 0 },
  { name: "PDF Reports", tagline: "Generate PDF reports from application data.", description: "Generate formatted PDF reports from application data on a schedule.", category: "Data Analysis", icon: "📑", difficulty: "INTERMEDIATE", pricing: "FREEMIUM", modelsCount: 9, robotsCount: 0, devicesCount: 0 },
  { name: "Dark Mode", tagline: "Add theme switching and dark palette support.", description: "Add theme switching and a well-contrasted dark palette to an existing product.", category: "Website Building", icon: "🌙", difficulty: "BEGINNER", pricing: "FREE", modelsCount: 9, robotsCount: 0, devicesCount: 0 },
  { name: "Clean Data", tagline: "Fix missing values, duplicates, and inconsistent fields.", description: "Fix missing values, duplicate rows, and inconsistent fields in a raw dataset.", category: "Data Analysis", icon: "🧹", difficulty: "INTERMEDIATE", pricing: "FREE", modelsCount: 9, robotsCount: 0, devicesCount: 0 },
  { name: "LinkedIn Posts", tagline: "Draft LinkedIn posts for founders and marketers.", description: "Draft LinkedIn posts in a founder or marketer's voice from a rough idea.", category: "Marketing", icon: "💼", difficulty: "BEGINNER", pricing: "FREE", modelsCount: 9, robotsCount: 0, devicesCount: 0 },
  { name: "Study Guides", tagline: "Create study guides from lectures or textbooks.", description: "Turn lecture notes or textbook chapters into a structured study guide.", category: "Research", icon: "🎓", difficulty: "BEGINNER", pricing: "FREE", modelsCount: 9, robotsCount: 0, devicesCount: 0 },
  { name: "Release Notes", tagline: "Summarize releases for customers and internal teams.", description: "Summarize a release into customer-facing notes and an internal changelog.", category: "Content Creation", icon: "📰", difficulty: "BEGINNER", pricing: "FREE", modelsCount: 9, robotsCount: 0, devicesCount: 0 },
  { name: "Rate Limiting", tagline: "Protect APIs with rate limits and quotas.", description: "Protect public APIs with sensible rate limits, quotas, and burst handling.", category: "Coding", icon: "🚦", difficulty: "ADVANCED", pricing: "FREE", modelsCount: 9, robotsCount: 0, devicesCount: 0 },
  { name: "Design System", tagline: "Define tokens, components, and usage rules for a design system.", description: "Define design tokens, components, and usage rules for a shared design system.", category: "Website Building", icon: "🎨", difficulty: "ADVANCED", pricing: "FREEMIUM", modelsCount: 8, robotsCount: 0, devicesCount: 0, featured: true, useCases: ["Design tokens", "Component API", "Docs site"] },
  { name: "Meeting Notes", tagline: "Turn call transcripts into action items and summaries.", description: "Turn raw call transcripts into summaries and clear action items.", category: "Productivity", icon: "🗒️", difficulty: "BEGINNER", pricing: "FREE", modelsCount: 9, robotsCount: 0, devicesCount: 0 },
  { name: "Pricing Pages", tagline: "Write pricing page copy and plan comparisons.", description: "Write pricing page copy and structure plan-comparison tables that convert.", category: "Marketing", icon: "🏷️", difficulty: "INTERMEDIATE", pricing: "FREE", modelsCount: 9, robotsCount: 0, devicesCount: 0 },
  { name: "Tailwind Styling", tagline: "Apply Tailwind utility classes for consistent UI styling.", description: "Apply consistent Tailwind utility classes across a component library.", category: "Coding", icon: "💨", difficulty: "BEGINNER", pricing: "FREE", modelsCount: 9, robotsCount: 0, devicesCount: 0 },
  { name: "RBAC", tagline: "Design role-based access control for users and resources.", description: "Design a role-based access control model for users, roles, and resources.", category: "Coding", icon: "🔑", difficulty: "ADVANCED", pricing: "PAID", modelsCount: 9, robotsCount: 0, devicesCount: 0 },
];

function taskSlug(name: string): string {
  return name
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

async function seedTasks() {
  console.log("Seeding tools...");
  const toolRecords = await Promise.all(
    TOOLS.map((t) =>
      prisma.tool.upsert({
        where: { slug: taskSlug(t.name) },
        update: {},
        create: { ...t, slug: taskSlug(t.name) },
      })
    )
  );

  console.log("Seeding tasks...");
  for (let i = 0; i < TASKS.length; i++) {
    const t = TASKS[i];
    const slug = taskSlug(t.name);
    const task = await prisma.task.upsert({
      where: { slug },
      update: {},
      create: {
        slug,
        name: t.name,
        tagline: t.tagline,
        description: t.description,
        category: t.category,
        icon: t.icon,
        difficulty: t.difficulty,
        pricing: t.pricing,
        modelsCount: t.modelsCount,
        robotsCount: t.robotsCount,
        devicesCount: t.devicesCount,
        featured: t.featured ?? false,
        likeCount: randomInt(0, 240),
        saveCount: randomInt(0, 120),
        subscriberCount: randomInt(0, 60),
      },
    });

    if (t.useCases && t.useCases.length > 0) {
      // Spread a handful of tools across this task's use-case chips so the
      // detail page's "most popular" filter has something real to filter.
      for (let j = 0; j < t.useCases.length; j++) {
        const useCase = t.useCases[j];
        const tool = pick(toolRecords);
        await prisma.taskTool.upsert({
          where: { taskId_toolId: { taskId: task.id, toolId: tool.id } },
          update: { useCase },
          create: { taskId: task.id, toolId: tool.id, useCase, rank: j },
        });
      }
    }
  }

  const taskCount = await prisma.task.count();
  const toolCount = await prisma.tool.count();
  console.log(`Done. ${taskCount} tasks and ${toolCount} tools in the database.`);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
