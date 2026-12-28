# Tech Stack — LifeOS Portfolio Dashboard

**Version:** v1.2.1
**Date:** 2026-12-28
**Author:** Rory (drafted by Claude)
**Status:** Decided. Supersedes v1.2.0.

---

## Decision in one line

LifeOS is **frontend only**: static files on GitHub Pages, with every user's data in their own browser's localStorage. There is no server, database, account or API key. (Decision: user, 2026-12-10, "No monorepo no db no backend all frontend".)

---

## Stack summary

| Layer | Tool | Version | Licence / cost |
|---|---|---|---|
| Runtime (build only) | Node.js | 24 LTS (22 or later works) | Free |
| Framework | React | 18.x | MIT |
| Build tool | Vite | 6.x | MIT |
| Language | TypeScript (strict) | 5.x | Apache 2.0 |
| Styling | Tailwind CSS | 3.x | MIT |
| Routing | React Router (react-router-dom) | 7.x | MIT |
| Page editor | BlockNote (Ariakit UI) | 0.57 | MPL-2.0 |
| Storage | Browser localStorage via `useLocalCollection` and `demoStore` | — | Built into the browser |
| Fonts | Fontsource: Geist, Newsreader, JetBrains Mono (self-hosted) | 5.x | OFL-1.1 fonts, MIT packages |
| Icons | lucide-react | 0.4x | ISC |
| Unit tests | Vitest | 4.x | MIT |
| End-to-end tests | Playwright (Chromium desktop + Pixel 5) | 1.x | Apache 2.0 |
| Accessibility checks | @axe-core/playwright (development only, not shipped to users) | 4.x | MPL-2.0, free |
| Lint and format | ESLint 8, Prettier 3 | — | MIT |
| CI and hosting | GitHub Actions + GitHub Pages | — | Free for public repos |

Removed in this version: Supabase (database and auth), `@supabase/supabase-js`, Vercel (`vercel.json`), the `/login` and `/signup` pages (they now redirect to `/dashboard`).

---

## How data works

- Each module (tasks, prompts, jobs, budget, projects, habits, habit checks) is one list in localStorage under `lifeos-demo-<name>-v1`, read and written by `useLocalCollection`. Pages use `PagesProvider` with the key `lifeos-demo-pages-v1`.
- Every row read back is checked by `cleanRow` rules in `demoStore.ts`, so a damaged or hand-edited value cannot crash a page.
- The first visit starts from sample content (a made-up persona). Settings offers backup download (JSON), restore (all or nothing), a blank workspace and a reset.
- When the browser refuses to save (storage full or blocked), the page shows `SAVE_FAILED` and points to the backup.

Limits to state honestly to users: data lives on one device and one browser profile; clearing site data deletes it; nothing syncs between devices. The dashboard banner and Settings say this.

---

## Why this stack

| Choice | Reason | Alternatives rejected |
|---|---|---|
| Browser storage only | Free forever, nothing to secure on a server, no keys in the repo, works offline once loaded | Supabase (needs keys and a second deploy target), a custom API (the user ruled out a backend) |
| GitHub Pages | Already used; deploys from the existing workflow on push to `main`; free | Vercel (a second host to maintain; removed) |
| React + Vite + Tailwind | Already in use; fast builds; utility CSS keeps one look | — |
| BlockNote | Notion-style blocks with `/` menu and Markdown export, MPL-2.0 | TipTap (more assembly), Lexical (more custom UI) |

---

## Standards-readiness check (ISO 9001, ISO 27001, DPTM, SOC 2)

| Area | Status | Rework risk if certifying later |
|---|---|---|
| Personal data processing (DPTM, ISO 27001 A.5.34) | No personal data leaves the device; no server copy exists | Low. If sync is ever added, a privacy notice, data-processing record and retention rules are needed first |
| Secrets management (ISO 27001 A.8.24, SOC 2 CC6.1) | No keys or secrets exist in code or CI | Low. `.env.example` should be checked to make sure it no longer lists Supabase variables (not verified here) |
| Change management (ISO 9001 8.5.6, SOC 2 CC8.1) | Conventional commits, CI gates (typecheck, lint, unit, build), Playwright before release | Medium. The owner has authorised direct merges to `main`; a certified process would need PR review before merge |
| Data integrity and availability (SOC 2 A1, PI1) | Input cleaning on read; backup and restore in Settings | Medium. Backups depend on the user; no automatic backup exists in a frontend-only design |
| Logging and monitoring (ISO 27001 A.8.15) | No server, so no server logs | Not applicable while frontend only |
| Accessibility (not a certification, WCAG 2.2 AA) | axe checks on every screen at 320, 390, 768 and 1280 px, keyboard tests, manual checks (LIFE-A11Y-001) | Low; automated checks find about a third of issues, so a person still needs to test with a screen reader |

---

## Dependency security

`npm audit` must report 0 known issues before release. On 2026-12-11 it reported 24 (2 in the shipped app, through React Router 6; the rest in development tools). Fixed by `npm audit fix`, React Router 7, Vite 6 and Vitest 4; all tests passed after the upgrade. At that time CI ran on Node 20, which all three support. A dependency check in CI is a recommended next step (ISO 27001 A.8.8 technical vulnerabilities, SOC 2 CC7.1).

## Changelog

| Version | Date | Change |
|---|---|---|
| v1.2.1 | 2026-12-28 | Node 24 replaces Node 20 (end of life April 2026). GitHub Actions moved to their current major versions. |
| v1.2.0 | 2026-12-11 | React Router 7, Vite 6, Vitest 4 for security fixes; dependency security section. |
| v1.1.0 | 2026-12-11 | Added @axe-core/playwright for automated accessibility checks; accessibility target raised to WCAG 2.2 AA. |
| v1.0.0 | 2026-12-10 | Rewrite for the frontend-only decision: removed Supabase and Vercel, added browser storage and how data works, alternatives table, standards-readiness check. |
| v0.3.0 | 2026-12-10 | Added BlockNote 0.57 (MPL-2.0, Ariakit UI) for pages; recorded why the XL add-ons, shadcn and Mantine variants are not used. |
| v0.2.0 | 2026-12-10 | Added Fontsource self-hosted fonts, lucide-react and GitHub Pages rows. Theme colours come from `src/styles/palette.ts`. |
| v0.1.0 | 2026-06-03 | Initial tech stack document created. |
