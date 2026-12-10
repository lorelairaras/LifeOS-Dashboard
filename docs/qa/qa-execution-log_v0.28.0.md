# QA Execution Log — LifeOS Portfolio Dashboard

**Version:** v0.28.0
**Date:** 2026-12-10
**Author:** Rory (logged by Claude)
**Status:** Active
**Supersedes:** qa-execution-log_v0.27.0.md

> Scope:
> - Slice 2: nested pages and block editor (spec: `docs/uiux/pages-editor-design_v0.1.0.md`).
> - Landing page redesign with product mockups.
>
> Branch: `feat/pages-editor`.

---

## Phase 27 — Pages, block editor, landing redesign

### What changed

| Area | Change |
|---|---|
| Pages | Notes became nested pages: BlockNote editor (Ariakit UI), autosave, icon, tags, sub-pages, breadcrumb, Markdown export, sidebar page tree, and Ctrl+K search over pages. `/dashboard/vault` redirects to `/dashboard/pages`. |
| Data | `PagesProvider` (one shared store). Demo mode saves to `localStorage['lifeos-demo-pages-v1']`. Migration `003_pages.sql` adds RLS, a cycle trigger and a one-time copy of notes. |
| Landing | Rebuilt in the workspace look. Four product mockups built from theme tokens. Spotlights for Pages, Tasks and Job Tracker. Restyled services, case study, about and contact sections. |
| Tests | `tests/e2e/pages.spec.ts` (TC-PG-E01..E17) replaces TC-KV-001..006. TC-RESP-23B now checks Pages. Unit tests TC-PG-001..011. |

### Gates run (final)

| Gate | Command | Result |
|---|---|---|
| TypeScript | `npm run typecheck` | PASS (0 errors) |
| ESLint | `npm run lint` | PASS (0 warnings) |
| Unit | `npx vitest run` | PASS: 123 tests |
| Build | `npm run build` | PASS. The editor is a lazy chunk of about 317 kB gzipped, loaded only on a page. |
| E2E | `npx playwright test` (chromium + mobile-chrome) | PASS: 139 passed, 1 skipped. The skip is TC-PG-E14, the sidebar tree, which is a drawer on mobile. |

### E2E history this phase

| Run | Result | Cause | Fix |
|---|---|---|---|
| 1 (pages + 23B) | 46 passed, 3 failed | Strict-mode violations: page links appear in both the sidebar tree and the main list | Scoped the locators to `main` (test-side) |
| 2 (pages) | 27 passed | n/a | n/a |
| 3 (full) | 133 passed | n/a | n/a |
| 4 (pages, after review fixes) | 2 failed (TC-PG-E16, both projects) | Demo pages were not stored until the first edit, so the test found nothing to check | Provider now saves demo pages on first load |
| 5 (pages) | 33 passed | n/a | n/a |
| 6 (full, with landing redesign) | 139 passed | n/a | n/a |

### Manual and visual checks

| Check | Result |
|---|---|
| Demo reload persistence (found BUG-PG-01) | Fixed. Verified in the browser: 9 pages stored, page opens after reload |
| Landing at 1440px, light and dark | OK |
| Landing at 375px | OK, no horizontal scroll. The board mockup shows 2 columns below 640px |

### Independent review

| Review | Reviewer | Findings | Outcome |
|---|---|---|---|
| Pages slice (`main..feat/pages-editor`) | Separate agent with no part in writing the code | 10 findings: 3 confirmed high, 4 plausible medium, 3 low | All fixed (BUG-PG-02..06). Page-tree arrow-key navigation deferred (acceptable for MVP). |
| Landing redesign (commit e1e66c2) | Separate agent with no part in writing the code | 6: tint classes producing no CSS (`/8`, `/12`), 2 false copy lines, overstated test claim, pipeline clipping at 320px, "one search" wording | All fixed (BUG-UI-07..09) |
| Local data features (commit 7b42845) | Separate agent with no part in writing the code | 7 + 1 outside the commit: one-click banner reset, stale account load could be saved as demo data, unvalidated restore, non-atomic restore, empty CI failure report, deploy not gated on CI, Settings a11y, tracked `.fuse_hidden` files | All fixed (BUG-DP-01..05); temp files untracked and ignored |

### Not verified

- Supabase mode (remote write queue, 0-row detection, account switch). No live project is configured; checked by code review and typecheck only.
- Migration `003_pages.sql` has not been run against a live database.

### Standards-readiness notes

- **Access control.** RLS is on `pages` and on `page_note_imports` (no client policies). Parents must have the same owner. (ISO 27001 A.8.3, SOC 2 CC6.1)
- **Data integrity.** `notes` is kept unchanged as a backup, and the copy cannot run twice. (ISO 27001 A.8.13)
- **Flag.** There is no trash or undo for deleted pages. Add one before real customer data. (SOC 2 C1.2)
- **Flag.** Demo data lives in browser storage only, with no PII sent anywhere. Keep it that way for DPTM.

---

## Phase 28: Browser-only workspace, backup and CI

| Area | Change |
|---|---|
| Data | All modules save in this browser without an account (`src/lib/demoStore.ts`, `useDemoSave`), with rows checked per module. |
| Settings | "Your data": download backup, restore (all or nothing), start blank, reset to example data. |
| Search | Ctrl+K matches words inside pages. |
| CI | Runs on every push and includes Playwright (2 workers, HTML report and traces on failure). Pages deploys only after CI passes on main. |

| Gate | Result |
|---|---|
| TypeScript, ESLint | PASS (0 errors, 0 warnings) |
| Unit (`npx vitest run`) | PASS: 132 tests |
| Build | PASS |
| E2E (`npx playwright test`) | PASS: 151 passed, 1 skipped (TC-PG-E14 on mobile, by design) |

E2E history: TC-DP-002 failed on both projects because the habit name is not exact text (test-side; now uses the delete button). Unit tests U01..U05 failed because Node has no `localStorage` (stubbed), and `clearDemoData` used `Object.keys` (changed to `key(i)`).

Not verified: the CI and deploy workflow changes have not run on GitHub yet; check the first run after the push.

## Changelog

| Version | Date | Change |
|---|---|---|
| v0.28.0 | 2026-12-10 | Phase 28: browser-only workspace with backup/restore, page-body search, CI with e2e and gated deploys; outcomes of the landing and local-data reviews. |
| v0.27.0 | 2026-12-10 | Phase 27: pages and block editor, review fixes, landing redesign. Gates, e2e history, checks, reviews, unverified areas. |
