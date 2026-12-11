# QA Execution Log — LifeOS Portfolio Dashboard

**Version:** v0.24.0
**Date:** 2026-06-13
**Author:** Rory
**Status:** Active
**Supersedes:** qa-execution-log_v0.23.1.md

> Scope: whole-app de-theme. Removed the gothic/decorative wording ("Rose Obsidian",
> "Grimoire", "Reliquary", "Séance", "Oracle" label, "Command Chamber", "Ritual") from
> user-facing strings, and rewrote landing copy in plain language with no em-dashes.

---

## Phase 24.2 — De-theme & plain copy

### What changed

| Area | Change |
|---|---|
| Flavor-names feature | Removed: the Settings toggle, the `flavor` prop on `PageHeader`, and the gothic page subtitles on five dashboard pages. The `useFlavorNames` hook remains but is no longer imported (dead, self-contained). |
| Brand | Sidebar profile line changed from "Rose Obsidian LifeOS" to "LifeOS" (`DashboardLayout.tsx`). |
| Command palette | All 12 sublabels rewritten as plain descriptions (e.g. "The Grimoire" -> "Your AI prompt library"). |
| Dashboard pages | Plain titles only (Today, Weekly Review, Habits, AI Assistant). Button labels de-themed ("Save weekly review", "Save today's plan"). AI page no longer references "The Oracle"; status text is plain. |
| Landing data | `lifeosProduct.ts` module names are plain (Tasks, Prompts, Job Tracker, Budget, Projects, Habits, Notes); value proposition, benefits, and `servicesData.ts` rewritten plainer with no em-dashes. |
| Landing sections | Hero, What it does, How it helps, Services, About, Contact copy rewritten plain; em-dashes removed. |
| Mock data | "Rose Obsidian design system" reference removed; "ritual" wording replaced. |
| CSS comments | "Rose Obsidian" / "Gothic grid" comments de-themed. |
| index.html | Title/description em-dashes replaced. |

### Gates run

| Gate | Command | Result |
|---|---|---|
| TypeScript typecheck | `npm run typecheck` | PASS (exit 0) |
| ESLint | `npm run lint` | PASS (exit 0, 0 warnings) |
| Themed-word sweep | grep over `src` + `index.html` | No themed vocabulary in user-facing strings or comments |
| Em-dash sweep (prose) | grep over landing + in-app copy | Removed from all visible prose; only conventional uses remain (date-range separator in Resume, a "no streak" glyph, and aria-labels) |
| Removed-feature sweep | grep `flavorOn` / `flavor=` | No references remain; nothing imports `useFlavorNames` |

Unit tests / `vite build` / Playwright remain deferred in-sandbox (Windows-installed `node_modules` lacks the Linux Rollup binary; no Playwright browsers) — unchanged from v0.23.x.

### Independent review

A separate review agent (no knowledge of the implementation) verified the change: typecheck + lint pass, no dangling `flavorOn`/`flavor=` references, all affected pages compile and render with plain titles, command palette intact with 12 plain commands, and no themed vocabulary in user-facing strings. Verdict: PASS, ~95% confidence. Its two nits (in-app em-dashes in the Notes and Habits pages) were then fixed.

### Deliberate non-changes

Internal identifiers and filenames were left as-is to avoid risky churn with no user-visible benefit: component/file names `WeeklySeancePage`, `AIOraclePage`, `TodayRitualPage`, `HabitRitualsPage`; the route path `/dashboard/oracle`; and the colour token `ro-oracle`. These are not shown to users. They can be renamed in a follow-up if desired.

---

## Changelog

- **v0.24.0 (2026-06-13):** Whole-app de-theme and plain-copy pass; flavor-names feature removed; typecheck + lint pass; independent review PASS.
- **v0.23.1 (2026-06-13):** Identity/contact correction (LinkedIn, Gmail, live demo URL, Vietnam removed).
- **v0.23.0 (2026-06-13):** QA for the Phase 24 product-landing reframe.
