# CompIntel — Compensation Intelligence System

A compensation intelligence platform focused on **structured, comparable** salary data — built for the AI Software Engineer Internship demo task (Track B, Full Stack).

Live URL: https://comp-intel-gold.vercel.app
Loom walkthrough: _TODO — add after recording_

## The core design idea

Job titles aren't comparable across companies — a "Senior Engineer" at a 50-person startup and an "L5" at Google aren't the same job. **Levels are.** So instead of storing salary entries against a raw title string, every entry is tagged with:

1. the company's own internal level name (`"L4"`, `"SDE II"`, `"Senior Engineer"` — whatever they actually call it), **and**
2. a standardized level band (`ENTRY → JUNIOR → MID → SENIOR → STAFF → PRINCIPAL → DISTINGUISHED`) that every company's levels map onto.

Comparison and aggregation queries group by the standardized band, not the raw title, so "compare Google vs. Amazon at Senior" is a real, meaningful query instead of a string match on inconsistent job titles. See [`research/competitor-analysis.md`](research/competitor-analysis.md) for how this compares to Levels.fyi, 6figr, AmbitionBox, and Glassdoor.

## Features

- **Salary explorer** (`/`) — searchable, filterable (company/role/level/location), sortable, paginated table
- **Company pages** (`/companies/[slug]`) — compensation aggregated by standardized level (median, avg, entry count)
- **Compare** (`/compare`) — pick 2–4 companies (+ optional role/level filter) for a side-by-side average comparison
- **Submit** (`/submit`) — public data ingestion form with server-side validation, company-name normalization, and duplicate detection

## Architecture

- **Frontend:** Next.js 16 (App Router) + React + TypeScript + TailwindCSS
- **Backend:** Next.js Route Handlers (`src/app/api/**`)
- **Database:** PostgreSQL + Prisma ORM (schema: `prisma/schema.prisma`)
- **Validation:** Zod schemas (`src/lib/validation.ts`), shared between the API boundary and the client form
- **Normalization:** `src/lib/normalize.ts` — company name normalization (find-or-create key), location title-casing, and a dedupe hash so an accidental double-submit doesn't skew aggregates
- **Shared query logic:** `src/lib/queries.ts` — company detail and compare aggregation logic used by both the API routes and the server-rendered pages directly (no page fetches its own API over HTTP)

### Data model

```
Company ──< CompanyLevel >── SalaryEntry >── Role
             (name + standardLevel)
```

`Company.normalizedName` is the dedup key on ingestion (strips legal suffixes, casing, whitespace). `CompanyLevel` is unique per `(companyId, name)` and carries the `standardLevel` enum used for cross-company comparison. `SalaryEntry.totalComp` is always computed server-side (`base + bonus + stock`) — never trusted from the client — and `dedupeHash` is a hash of the normalized submission tuple, checked on insert to reject exact accidental resubmits (409).

### Deliberate scope cuts (v1)

- No authentication — submission is open, documented as a v2 item (see `research/competitor-analysis.md`)
- No vesting-schedule modeling — stock is stored as one flat annualized figure
- No full per-company level ladder — one shared `StandardLevel` enum rather than a configurable ladder-mapping system

## Local development

Requires Node 20+.

```bash
npm install
npx prisma dev          # starts a local Postgres instance, prints a DATABASE_URL
# put that DATABASE_URL in .env
npx prisma migrate deploy
npm run db:seed         # seeds ~6 companies, levels, roles, and ~125 salary entries
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

## Deploying

1. Provision a Postgres database (Neon, Railway, etc.) and set `DATABASE_URL` in your deployment platform's env vars.
2. Run migrations against it once: `DATABASE_URL=<prod-url> npm run db:migrate:deploy`
3. Seed it if you want demo data: `DATABASE_URL=<prod-url> npm run db:seed`
4. Deploy the app (e.g. to Vercel) with `DATABASE_URL` set as an environment variable. `postinstall` runs `prisma generate` automatically on install.
