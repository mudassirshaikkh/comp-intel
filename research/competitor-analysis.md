# Competitor Analysis — Compensation Intelligence Platforms

Research done by browsing each platform directly (Aug 2026) before implementation, as required by the brief.

## Key observations

**Levels.fyi (primary reference).** The core mechanic is a per-company **level ladder** shown right on the homepage — Google's L3–L10, Microsoft's numeric bands (59–80), Amazon's SDE I–Distinguished Engineer, Oracle's IC-1–IC-7 — with informal titles mapped onto each rung. Every salary submission is tagged to one of these levels, not just a job title, and the company page aggregates by level: a table of avg total/base/stock/bonus per level, a "Compare Levels" tool, and a raw feed of recent (partially paywalled) submissions. Data entry is gated behind "add your own salary to unlock more," which is their growth loop. Vesting schedules are modeled explicitly (e.g., Google's 38/32/20/10 GSU schedule) since stock isn't flat year-over-year — this is more nuance than we implement in the MVP, and worth calling out as a scoping decision.

**6figr.** Same level-based philosophy as Levels.fyi but leans harder into comparison and percentiles: "compare against people with similar skills/school/batch," percentile position rather than just avg/median, plus adjacent gimmicks (Offer GPT for parsing offer letters, a layoffs tracker, auto-apply). The level+role+company+location search structure is close to what we built, minus the percentile machinery.

**AmbitionBox.** Structurally the opposite of Levels.fyi: salaries are bucketed by **job title + years-of-experience range** (e.g., "Software Engineer, 1–6 yrs"), not by internal level. Every row is exact-number-gated behind login/"Unlock." Volume is the product (26k+ data points per title at large IT services firms) but comparability across companies is weak — "Software Engineer" at TCS and "Software Engineer" at Google are wildly different jobs, and the site doesn't try to reconcile that. This is the exact failure mode the brief's "levels matter more than job titles" principle is warning against, and it's the strongest argument for our schema design.

**Glassdoor.** Broadest but shallowest on compensation: salary estimates per job title, bundled into a much larger product (company reviews, ratings, interview questions, Fishbowl discussions). No standardized leveling at all — comparison across companies is essentially impossible beyond eyeballing title-matched ranges.

**The actual design problem, restated:** Levels.fyi and 6figr solve comparability by making the submitter classify their level at submission time. AmbitionBox and Glassdoor don't, and comparability suffers for it. Our schema (`CompanyLevel.standardLevel`, a shared `StandardLevel` enum) is a compressed version of the Levels.fyi approach — one shared band instead of a full company-specific ladder — sized for an MVP rather than a full ladder-mapping database.

## Feature comparison sheet

| Feature | Levels.fyi | 6figr | AmbitionBox | Glassdoor | Build? |
|---|---|---|---|---|---|
| Standardized level (not just title) | Yes — full company ladders | Yes | No | No | **Yes** — core of our schema |
| Salary search/filter (company, role, location) | Yes | Yes | Yes | Yes | **Yes** |
| Company aggregate stats (avg/median by level) | Yes | Yes | Partial (by title+exp band) | Partial (by title) | **Yes** |
| Cross-company comparison view | Yes ("Compare Levels") | Yes | Weak (title-matched only) | No | **Yes** |
| User-submitted data | Yes, gated | Yes | Yes, gated | Yes, gated | **Yes**, ungated for MVP |
| Auth-gated data access | Yes | Partial | Yes | Yes | **No** — deliberately out of scope, noted below |
| Base/bonus/stock breakdown | Yes | Yes | Rarely broken out | Rarely broken out | **Yes** |
| Vesting-schedule modeling | Yes (per-company schedules) | No | No | No | **No** — out of scope, stock treated as flat annualized |
| Percentile-based comparison | No | Yes | No | No | **No** — avg/median only for MVP |
| Company reviews / culture content | No | No | No | Yes | **No** — out of scope, not a compensation feature |
| Offer letter parsing / AI tools | No | Yes | No | No | **No** — out of scope |
| Job listings | Yes | Yes | No | Yes | **No** — out of scope |

## Scoping decisions this drove

- **Ungated data access** — the reference sites gate exact numbers behind a submission or login. We skip this for the MVP (no auth) since it adds a whole account system for a demo task without changing the core architecture story; documented as a v2 item in the Loom video.
- **No full company-specific level ladder** — Levels.fyi maps *every* internal rung (L3, L4, L5...) to context. We use a single shared `StandardLevel` enum (Entry → Distinguished) that every company's levels map onto, which is enough to prove the comparability point without building a full per-company ladder-configuration system.
- **Flat annualized stock, no vesting schedule** — real platforms model multi-year vesting curves; we store one annualized stock figure per entry, which keeps the schema and total-comp math simple and is a reasonable MVP simplification.
