# QA Execution Log — LifeOS Portfolio Dashboard

**Version:** v0.26.0
**Date:** 2026-12-10
**Author:** Rory (logged by Claude)
**Status:** Active
**Supersedes:** qa-execution-log_v0.25.0.md (history for phases up to 25 stays in that file)

> Scope: Notion-style workspace UI, slice 1 (spec: `docs/uiux/notion-workspace-design_v0.1.0.md`).
> Branch `feat/notion-workspace-ui`.

---

## Phase 26 — Notion-style workspace UI (slice 1)

### What changed

| Area | Change |
|---|---|
| Theme | Paper/Ink/Sage/Rose/Mist palette in `src/styles/palette.ts`, served as CSS variables; light and dark themes; no-flash theme script in `index.html`. |
| Type | Self-hosted Geist (UI), Newsreader (page titles), JetBrains Mono (prompts). Google Fonts removed. |
| Layout | Notion-style sidebar with collapsible groups, mobile top bar, global search (Ctrl/⌘K). |
| Database views | Table and Board views for Tasks, Jobs and Projects; choice remembered per page. |
| Retired | Bats and glow effects on the dashboard (`bats.spec.ts` removed with the feature). |
| Deploy | GitHub Pages: every route gets its own `index.html` (deep links return 200). |

### Gates run (final, after fixes)

| Gate | Command | Result |
|---|---|---|
| TypeScript | `npm run typecheck` | PASS (0 errors) |
| ESLint | `npm run lint` | PASS (0 warnings) |
| Unit | `npx vitest run` | PASS — 6 files, 112 tests |
| Build | `npm run build` | PASS |
| GH Pages build | `npm run build:ghpages` + `spa-routes.mjs` | PASS — 14 route entry points |
| E2E | `npx playwright test` (chromium + mobile-chrome) | PASS — 112/112 |

### E2E history this phase

| Run | Result | Notes |
|---|---|---|
| 1 (full) | 101 passed, 11 failed | Classified: 1 layout bug (BUG-UI-01), 1 a11y gap (BUG-UI-02), 1 interaction change (job status pills → dropdown), 2 test-side (stale text, lazy-load race). |
| 2 (targeted, 28 tests) | 28 passed | After fixes. |
| 3 (full) | 112 passed | Final. |

### Visual checks (built-in browser, dev server)

| Check | Result |
|---|---|
| Home, Tasks (table + board), Today, Budget, Prompts at 1440px, light | Looks as specified |
| Tasks board, dark theme | Looks as specified |
| Jobs at 390px | No page-level sideways scroll after BUG-UI-01 fix; table scrolls in its own box |
| 320px and 768px | Covered by TC-UI-040 (automated), not eyeballed |
| Portfolio pages | Not visually re-checked this phase (inherits palette by design, C-03) |

### New test cases

| ID | What it checks |
|---|---|
| TC-UI-010 | Theme choice persists after reload |
| TC-UI-011 | Sidebar group collapse |
| TC-UI-020 | Table/Board switch on Tasks, Jobs, Projects; remembered after reload |
| TC-UI-021 | "New in Blocked" on the board pre-sets status |
| TC-UI-030 | Ctrl+K search, arrow keys, Enter navigates |
| TC-UI-040 | No horizontal page scroll at 320/390/768/1440 (4 pages) |
| TC-UI-050 | GH Pages route list matches the router |
| palette tests | WCAG AA contrast for every text token on every surface, both themes |

### Independent review (reviewer ≠ author)

A fresh review agent with no memory of the work reviewed the full diff. It found 12 items; fixes below were
then re-verified by the gates (typecheck 0, lint 0, vitest 112/112, build PASS, Playwright **118/118**).

| # | Finding | Action |
|---|---|---|
| 1 | Ctrl+K opened search over a form; Esc closed both and lost the draft | Fixed (BUG-UI-05), TC-UI-031 |
| 2 | Arrow keys moved the search highlight out of view | Fixed: highlighted option scrolls into view |
| 3 | Search did not trap Tab or restore focus | Fixed (BUG-UI-06), TC-UI-032 |
| 4 | Table/Board tabs and theme radios had no arrow keys | Fixed: `rovingKeys.ts` + roving tabindex, TC-UI-033 |
| 5 | Board cards lacked actions the table has | Fixed: done toggle (tasks), open/edit/delete (jobs, projects) |
| 6 | Portfolio small labels below AA (opacity suffixes) | Fixed: solid `text-ro-pink` |
| 7 | Stale `animate-glow-pulse` and pink glow shadow | Fixed. Unused files (`AmbientBats`, `useMotionEffects`, `TaskCard`, `JobCard`, `JobFilters`) left in place per the no-delete rule; owner to decide |
| 8 | Row actions invisible on tablets (no hover) | Fixed: hidden only on `(hover: hover)` devices |
| 9 | Dark first load kept light browser-bar colour | Fixed in `index.html` theme script |
| 10 | Combobox: empty message inside listbox, no result count | Fixed: message moved out, `aria-live` count |
| 11 | Mobile drawer lacks Esc/focus trap | Pre-existing on main; logged, not fixed in this slice |
| 12 | Settings hex values duplicated palette | Fixed: reads `palette.ts`; inline style kept with a reason comment |

### Unused file removal (owner approved, 2026-12-10)

Removed with `git rm` (recoverable from history) after confirming no imports outside themselves:
`src/components/AmbientBats.tsx`, `src/hooks/useMotionEffects.ts`,
`src/features/tasks/components/TaskCard.tsx`, `src/features/jobs/components/JobCard.tsx`,
`src/features/jobs/components/JobFilters.tsx`.
Gates after removal: typecheck 0, lint 0, vitest 112/112, build PASS, Playwright 118/118.

### New test cases (review round)

| ID | What it checks |
|---|---|
| TC-UI-031 | Ctrl+K does not open search while a form dialog is open |
| TC-UI-032 | Esc closes search and focus returns to the trigger |
| TC-UI-033 | Arrow keys switch Table/Board tabs and move focus |

---

## Changelog

| Version | Date | Change |
|---|---|---|
| v0.26.0 | 2026-12-10 | Phase 26: Notion-style workspace UI slice 1 — gates, e2e history, visual checks, independent review, unused file removal, new test cases. |
