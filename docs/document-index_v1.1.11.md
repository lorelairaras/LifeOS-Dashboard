# Document Index — LifeOS Portfolio Dashboard

**Version:** v1.1.11
**Date:** 2027-01-02
**Author:** Rory
**Status:** Active
**Supersedes:** document-index_v1.1.10.md (in `docs/archive/`)

> Lists the current version of every document. Older versions, and documents replaced by later decisions, are in
> `docs/archive/` in the same folder layout. What is still to be built is in the remaining work plan (entry 69).

---

## How the docs are organized

- **Current documents** sit in their topic folder (`docs/product/`, `docs/qa/` and so on). Each folder holds one version of each document: the latest.
- **Versions:** a change creates a new file with a higher version number (MAJOR.MINOR.PATCH). The previous version moves to `docs/archive/` with the same path. Nothing is deleted.
- **Changelog:** every document ends with one.
- **IDs:** requirements, tests and bugs have unique IDs (FR-, TC-, BUG-). Entry numbers below are stable and are not reused.
- **Status column:** shows the current state. A file's own header may show the status it had when it was last edited (early specs say "Draft" though the feature is built).

---

## Start here

| # | Document | Path | Status | Version |
|---|---|---|---|---|
| 1 | README (versions in `CHANGELOG.md`) | `README.md` | Active | v3.0.9 |
| 2 | Working rules for Claude | `CLAUDE.md` | Active | v0.1.0 |
| 69 | Remaining Work Plan (everything not yet built) | `docs/product/remaining-work-plan_v0.2.3.md` | Draft, awaiting owner review | v0.2.3 |
| 59 | Design Direction (plain names, status by item) | `docs/uiux/design-direction_v0.1.9.md` | Draft for owner decision | v0.1.9 |

---

## Product (`docs/product/`)

| # | Document | Path | Status | Version |
|---|---|---|---|---|
| 3 | Project Brief | `docs/product/project-brief_v0.1.0.md` | Draft | v0.1.0 |
| 4 | Product Vision | `docs/product/product-vision_v0.2.0.md` | Draft | v0.2.0 |
| 5 | MVP Scope | `docs/product/mvp-scope_v0.2.0.md` | Draft | v0.2.0 |
| 6 | Roadmap (releases R1–R8, backlog BL-01..09) | `docs/product/roadmap_v0.4.1.md` | Draft, awaiting owner review | v0.4.1 |
| 7 | Decision Log | `docs/product/decision-log_v0.1.0.md` | Active | v0.1.0 |
| 69 | Remaining Work Plan | `docs/product/remaining-work-plan_v0.2.3.md` | Draft, awaiting owner review | v0.2.3 |
| 76 | LifeOS Audit | `docs/product/lifeos-audit_v0.1.3.md` | Draft, awaiting owner review | v0.1.3 |
| 77 | Personalization Plan | `docs/product/personalization-plan_v0.1.1.md` | Draft, awaiting owner review | v0.1.1 |

---

## Requirements (`docs/requirements/`)

| # | Document | Path | Status | Version |
|---|---|---|---|---|
| 10 | Functional Requirements | `docs/requirements/functional-requirements_v0.2.0.md` | Draft | v0.2.0 |
| 11 | User Stories | `docs/requirements/user-stories_v0.1.0.md` | Draft | v0.1.0 |
| 12 | Acceptance Criteria | `docs/requirements/acceptance-criteria_v0.1.0.md` | Draft | v0.1.0 |

## Feature specs (`docs/requirements/features/`)

| # | Feature | Path | Status | Version |
|---|---|---|---|---|
| 14 | Dashboard Home | `docs/requirements/features/dashboard-home_v0.1.0.md` | Built | v0.1.0 |
| 15 | Tasks | `docs/requirements/features/task-tracker_v0.1.0.md` | Built | v0.1.0 |
| 16 | Prompts | `docs/requirements/features/prompt-library_v0.1.0.md` | Built | v0.1.0 |
| 17 | Job Tracker | `docs/requirements/features/job-tracker_v0.1.0.md` | Built | v0.1.0 |
| 18 | Budget | `docs/requirements/features/budget-tracker_v0.1.0.md` | Built | v0.1.0 |
| 19 | Projects | `docs/requirements/features/projects_v0.1.0.md` | Built | v0.1.0 |
| 50 | LifeOS Product Landing (Services part replaced by entry 68) | `docs/requirements/features/lifeos-product-landing_v0.1.2.md` | Built, partly superseded | v0.1.2 |
| 52 | LIFE-IMPORT-001 Markdown Folder Import | `docs/requirements/features/markdown-folder-import_v0.1.0.md` | Built | v0.1.0 |
| 53 | LIFE-INBOX-001 Quick Capture | `docs/requirements/features/quick-capture_v0.1.0.md` | Built | v0.1.0 |
| 54 | LIFE-FOOD-001 Food Tracker | `docs/requirements/features/food-tracker_v0.1.1.md` | Built | v0.1.1 |
| 55 | LIFE-MUSIC-001 / LIFE-WATCH-001 Music, Watch and Read | `docs/requirements/features/music-and-watch-read_v0.1.1.md` | Built | v0.1.1 |
| 56 | LIFE-THEME-001 Colour Themes | `docs/requirements/features/colour-themes_v0.1.1.md` | Built | v0.1.1 |
| 57 | LIFE-LIB-001 Link Library | `docs/requirements/features/link-library_v0.1.1.md` | Built | v0.1.1 |
| 58 | LIFE-WEEK-001 Calendar (month, week, day) | `docs/requirements/features/calendar_v0.2.1.md` | Built | v0.2.1 |
| 60 | LIFE-PANEL-001 Side Panel | `docs/requirements/features/side-panel_v0.1.2.md` | Built | v0.1.2 |
| 61 | LIFE-VIEWS-001 List View and Saved Filters | `docs/requirements/features/list-view-and-saved-filters_v0.1.1.md` | Built | v0.1.1 |
| 62 | LIFE-STATES-001 Interface States | `docs/requirements/features/ui-states_v0.1.1.md` | Built | v0.1.1 |
| 63 | LIFE-A11Y-001 Accessibility Pass | `docs/requirements/features/accessibility-pass_v0.1.0.md` | Built | v0.1.0 |
| 64 | LIFE-RESUME-001 Return to Your Place | `docs/requirements/features/resume-place_v0.1.1.md` | Built | v0.1.1 |
| 65 | LIFE-DENSITY-001 Layout Density | `docs/requirements/features/density_v0.1.0.md` | Built | v0.1.0 |
| 66 | LIFE-SPLIT-001 Split View | `docs/requirements/features/split-view_v0.1.0.md` | Built | v0.1.0 |
| 67 | LIFE-HOME-001 Customizable Home | `docs/requirements/features/home-layout_v0.1.0.md` | Built | v0.1.0 |
| 68 | LIFE-LANDING-001 Landing Page Update | `docs/requirements/features/landing-page_v0.1.0.md` | Built | v0.1.0 |
| 75 | LIFE-GOALS-001 Goals | `docs/requirements/features/goals_v0.1.2.md` | Built | v0.1.2 |
| 78 | LIFE-SAVE-001 Saving Your Work | `docs/requirements/features/saving-your-work_v0.1.1.md` | Built | v0.1.1 |
| 79 | LIFE-BACKUP-001 Password for the Backup File | `docs/requirements/features/backup-password_v0.1.0.md` | Built | v0.1.0 |

---

## Architecture (`docs/architecture/`)

| # | Document | Path | Status | Version |
|---|---|---|---|---|
| 20 | System Architecture | `docs/architecture/system-architecture_v0.1.0.md` | Draft | v0.1.0 |
| 21 | Tech Stack | `docs/architecture/tech-stack_v1.2.1.md` | Active | v1.2.1 |
| 49 | Component Guide | `docs/architecture/component-guide_v0.14.0.md` | Active | v0.14.0 |
| 22 | Data Model | `docs/architecture/data-model_v0.2.0.md` | Draft | v0.2.0 |

## Optional AI (`docs/ai/`)

| # | Document | Path | Status | Version |
|---|---|---|---|---|
| 25 | AI Feature Plan | `docs/ai/ai-feature-plan_v0.1.0.md` | Reference (release R7) | v0.1.0 |
| 26 | AI Requirements | `docs/ai/ai-requirements_v0.1.0.md` | Reference (release R7) | v0.1.0 |
| 27 | AI Architecture | `docs/ai/ai-architecture_v0.1.1.md` | Reference (release R7) | v0.1.1 |
| 28 | AI Privacy Notes | `docs/ai/ai-privacy-notes_v0.1.1.md` | Reference (not built) | v0.1.1 |
| 29 | AI Test Cases | `docs/ai/ai-test-cases_v0.1.0.md` | Reference (release R7) | v0.1.0 |

## 3D (`docs/3d/`)

| # | Document | Path | Status | Version |
|---|---|---|---|---|
| 30 | 3D Feature Plan | `docs/3d/3d-feature-plan_v0.1.0.md` | Deferred (plan EX-02) | v0.1.0 |
| 31 | 3D Architecture | `docs/3d/3d-architecture_v0.1.0.md` | Deferred (plan EX-02) | v0.1.0 |
| 32 | 3D Test Cases | `docs/3d/3d-test-cases_v0.1.0.md` | Deferred (plan EX-02) | v0.1.0 |

---

## UI/UX (`docs/uiux/`)

| # | Document | Path | Status | Version |
|---|---|---|---|---|
| 59 | Design Direction | `docs/uiux/design-direction_v0.1.9.md` | Draft for owner decision | v0.1.9 |
| 48 | Notion-style Workspace UI (current tokens) | `docs/uiux/notion-workspace-design_v0.1.0.md` | Approved | v0.1.0 |
| 51 | Pages and Block Editor design | `docs/uiux/pages-editor-design_v0.1.0.md` | Approved | v0.1.0 |
| 34 | Design System (tokens replaced by entry 48) | `docs/uiux/design-system_v0.1.0.md` | Reference | v0.1.0 |
| 33 | Screen Inventory | `docs/uiux/screen-inventory_v0.2.0.md` | Draft | v0.2.0 |
| 35 | Responsive Design | `docs/uiux/responsive-design_v0.1.0.md` | Active | v0.1.0 |
| 47 | Naming Conventions | `docs/uiux/naming-conventions_v0.1.0.md` | Active | v0.1.0 |

---

## QA (`docs/qa/`)

| # | Document | Path | Status | Version |
|---|---|---|---|---|
| 36 | Test Plan | `docs/qa/test-plan_v0.1.0.md` | Draft | v0.1.0 |
| 37 | Test Cases | `docs/qa/test-cases_v0.3.0.md` | Active | v0.3.0 |
| 38 | Playwright Plan | `docs/qa/playwright-plan_v0.1.0.md` | Draft | v0.1.0 |
| 39 | QA Execution Log | `docs/qa/qa-execution-log_v0.57.0.md` | Active | v0.57.0 |
| 40 | Bug Fix Log | `docs/qa/bug-fix-log_v0.28.0.md` | Active | v0.28.0 |
| 80 | Screen Reader Check | `docs/qa/screen-reader-check_v1.0.0.md` | Ready to use, not done yet | v1.0.0 |

## Deployment (`docs/deployment/`)

| # | Document | Path | Status | Version |
|---|---|---|---|---|
| 41 | Deployment Plan | `docs/deployment/deployment-plan_v0.2.1.md` | Active | v0.2.1 |
| 70 | GitHub Pages Deployment Guide | `docs/deployment/github-pages-deployment-guide_v0.1.1.md` | Active | v0.1.1 |

## Security (`docs/security/`)

| # | Document | Path | Status | Version |
|---|---|---|---|---|
| 43 | Privacy and Data Notes | `docs/security/privacy-and-data-notes_v1.0.3.md` | Draft, awaiting owner approval | v1.0.3 |

## Decisions (`docs/decisions/`)

| # | Document | Path | Status | Version |
|---|---|---|---|---|
| 44 | Human Decisions Log | `docs/decisions/human-decisions_v0.3.0.md` | Active | v0.3.0 |

---

## Archive (`docs/archive/`)

Older versions of every document above, plus these documents that later decisions replaced:

| # | Document | Archived path | Why archived |
|---|---|---|---|
| 8 | Phase Roadmap (June phases) | `docs/archive/product/phase-roadmap_v0.1.0.md` | Replaced by the roadmap and the remaining work plan |
| 9 | Session Checkpoint (Phase 3) | `docs/archive/product/session-checkpoint_v0.1.0.md` | Point-in-time record |
| 46 | Improvement Meta Prompt | `docs/archive/product/improvement-meta-prompt_v0.1.0.md` | Completed planning prompt |
| 72 | Fluid Design Meta Prompt | `docs/archive/product/fluid-design-meta-prompt_v0.1.0.md` | Completed planning prompt |
| 73 | Ashen Orchid Design Meta Prompt | `docs/archive/product/ashen-orchid-design-meta-prompt_v0.2.0.md` | Completed planning prompt |
| 71 | Phase 25 Improvement Meta Prompt | `docs/archive/product/phase-25-improvement-meta-prompt_v0.1.0.md` | Completed planning prompt; open items moved to the remaining work plan |
| 13 | Portfolio spec (personal portfolio page) | `docs/archive/requirements/features/portfolio_v0.1.0.md` | Replaced by entries 50 and 68 |
| 74 | Week Planner (first cut of the calendar) | `docs/archive/requirements/features/week-planner_v0.1.0.md` | Replaced by entry 58 |
| 23 | Supabase Plan | `docs/archive/architecture/supabase-plan_v0.1.0.md` | Frontend only: no backend |
| 24 | Database Schema | `docs/archive/architecture/database-schema_v0.1.0.md` | No database |
| 42 | Vercel Guide | `docs/archive/deployment/vercel-deployment-guide_v0.2.0.md` | Vercel removed; GitHub Pages only |
| 45 | Personal Setup Guide | `docs/archive/deployment/personal-setup-guide_v0.1.0.md` | No setup needed; see README |

---

## Engineering notes

- CI quality gate: `.github/workflows/ci.yml` (typecheck, lint, unit tests, build on PRs into main and non-main pushes).
- Deploy: `.github/workflows/deploy-pages.yml` (GitHub Pages) only.
- Demo chatbot: `src/features/chatbot/` (rule-based, client-side, no API).

---

## Changelog

| Version | Date | Change |
|---|---|---|
| v1.1.11 | 2027-01-02 | QA execution log v0.57.0. |
| v1.1.10 | 2027-01-02 | QA execution log v0.56.0. |
| v1.1.9 | 2027-01-02 | QA log v0.55.0, bug fix log v0.28.0, README v3.0.7. |
| v1.1.8 | 2027-01-01 | QA log v0.54.0, README v3.0.6. |
| v1.1.7 | 2027-01-01 | Added the Screen Reader Check (80). QA log v0.53.0, bug log v0.27.0, privacy notes v1.0.3, README v3.0.5. |
| v1.1.6 | 2027-01-01 | QA log v0.52.0, bug log v0.26.0, README v3.0.4. |
| v1.1.5 | 2027-01-01 | Password for the backup file: LIFE-BACKUP-001 added, QA log v0.51.0, README v3.0.3, and seven documents that described backups as readable text. |
| v1.1.4 | 2027-01-01 | QA log v0.50.1, README v3.0.2. |
| v1.1.3 | 2026-12-31 | Added the Saving Your Work spec (78). Audit v0.1.2, remaining work plan v0.2.2, side panel v0.1.2, goals v0.1.1, component guide v0.14.0, QA log v0.50.0, bug log v0.25.0, README v3.0.1. |
| v1.1.2 | 2026-12-31 | README v3.0.0. Its change history is now in `CHANGELOG.md`. |
| v1.1.1 | 2026-12-28 | QA log v0.49.0, bug log v0.24.0, audit v0.1.1, remaining work plan v0.2.1, tech stack v1.2.1, privacy notes v1.0.1, deployment plan v0.2.1, AI architecture and AI privacy notes v0.1.1, README v2.1.1. |
| v1.1.0 | 2026-12-28 | Added Goals spec (75), audit (76) and personalization plan (77). Privacy notes v1.0.0, remaining work plan v0.2.0, QA log v0.48.0, bug log v0.23.0, README v2.1.0. |
| v1.0.1 | 2026-12-11 | Remaining work plan v0.1.1, QA log v0.47.0, bug log v0.22.0 (CI fix and navigation fixes). |
| v1.0.0 | 2026-12-11 | Structural overhaul: superseded versions and replaced documents moved to `docs/archive/`; index rebuilt with one row per current document and an Archive section. Added the remaining work plan (69), the GitHub Pages guide (70, previously missing) and the Phase 25 prompt (71). Fixed: design system path (v0.2.0 never existed), stale version cells, duplicate entry numbers 48 and 49 (archived prompts renumbered 72 and 73; week planner 74). Roadmap v0.4.0, design direction v0.1.9, QA log v0.46.0, GitHub Pages guide v0.1.1 (Supabase and Vercel references removed), landing spec v0.1.2. |
| v0.40.0 | 2026-12-11 | LIFE-LANDING-001 spec (68); landing spec v0.1.1 (Services superseded); QA log v0.45.0, bug log v0.21.0. |
| v0.39.0 | 2026-12-11 | LIFE-HOME-001 spec (67); QA log v0.44.0, bug log v0.20.0, design direction v0.1.8, component guide v0.13.0. |
| v0.38.0 | 2026-12-11 | LIFE-SPLIT-001 spec (66); QA log v0.43.0, bug log v0.19.0, design direction v0.1.7, component guide v0.12.0. |
| v0.37.0 | 2026-12-11 | LIFE-DENSITY-001 spec (65); QA log v0.42.0, bug log v0.18.0, design direction v0.1.6. |
| v0.36.0 | 2026-12-11 | LIFE-RESUME-001 spec (64); QA log v0.41.0, bug log v0.17.0, design direction v0.1.5. |
| v0.35.0 | 2026-12-11 | Phase 40: tech stack v1.2.0 (dependency security), QA log v0.40.0. |
| v0.34.0 | 2026-12-11 | Phase 39: accessibility pass spec LIFE-A11Y-001 v0.1.0, tech stack v1.1.0, component guide v0.11.0, design direction v0.1.4, QA log v0.39.0, bug log v0.16.0. |
| v0.33.0 | 2026-12-11 | Phase 38: interface states spec LIFE-STATES-001 v0.1.1, design direction v0.1.3, component guide v0.10.0, human decisions v0.3.0, QA log v0.38.0, bug log v0.15.0. |
| v0.32.0 | 2026-12-11 | Phase 37: List view and saved filters spec LIFE-VIEWS-001 v0.1.1, design direction v0.1.2, component guide v0.9.0, QA log v0.37.0, bug log v0.14.0. |
| v0.31.0 | 2026-12-10 | Phase 36: Side panel spec LIFE-PANEL-001 v0.1.1, design direction v0.1.1, component guide v0.8.0, QA log v0.36.0, bug log v0.13.0. |
| v0.30.0 | 2026-12-10 | Phase 35: Calendar spec LIFE-WEEK-001 v0.2.1, roadmap v0.3.0 (feature backlog), design direction v0.1.0, QA log v0.35.0, bug log v0.12.0. |
| v0.29.0 | 2026-12-10 | Phase 34: human decisions v0.2.0 (HD-004..006), QA log v0.34.0. |
| v0.28.0 | 2026-12-10 | Phase 33: link library and colour themes specs; component guide v0.7.0, QA log v0.33.0, bug log v0.11.0. |
| v0.27.0 | 2026-12-10 | Phase 32: Food, Music, Watch & Read specs built; component guide v0.6.0, QA log v0.32.0, bug log v0.10.0. |
| v0.26.0 | 2026-12-10 | Phase 31: quick capture and food tracker specs added; import spec built; QA log v0.31.0, bug log v0.9.0, component guide v0.5.0. |
| v0.25.0 | 2026-12-10 | Phase 30: roadmap v0.2.0 and LIFE-IMPORT-001 spec added; frontend only (Supabase, Vercel, auth removed; their docs marked superseded), README v2.0.0, tech stack v1.0.0, component guide v0.4.0, QA log v0.30.0, bug log v0.8.0. |
| v0.24.0 | 2026-12-10 | Phase 29: QA log v0.29.0, bug log v0.7.0, component guide v0.3.0. |
| v0.23.0 | 2026-12-10 | QA log v0.28.0 and Bug log v0.6.0: browser-only workspace, backup/restore, CI e2e and gated deploys. |
| v0.22.0 | 2026-12-10 | Slice 2: added Pages and Block Editor design (#51); Tech Stack v0.3.0 (BlockNote); Component Guide v0.2.0; QA log v0.27.0; Bug log v0.5.0. Migration 003_pages.sql added. |
| v0.21.0 | 2026-12-10 | Notion-style workspace UI: added UI spec (#48) and Component Guide (#49); Tech Stack to v0.2.0 (self-hosted fonts, theme tokens); QA log to v0.26.0; Bug log to v0.4.0. |
| v0.20.0 | 2026-06-15 | System improvements: CI quality gate, error boundary + SEO/social meta, dead/themed-code cleanup (renamed WeeklySeancePage->WeeklyReviewPage, AIOraclePage->AIAssistantPage; unused modules stubbed), and a free-tier demo chatbot. QA log to v0.25.0. |
| v0.19.0 | 2026-06-13 | Whole-app de-theme; flavor-names feature removed; plain copy. QA log to v0.24.0. |
| v0.18.1 | 2026-06-13 | Identity/contact correction. QA log to v0.23.1. |
| v0.18.0 | 2026-06-13 | Product-landing reframe; LifeOS Product Landing & Services spec (#50). QA log to v0.23.0. |
| v0.17.0 | 2026-06-12 | Design meta prompts registered (#48, #49). |
| v0.16.0 | 2026-06-12 | 23C wording branch reconciled; Naming Conventions (#47). |
| v0.15.0 | 2026-06-12 | Cleared-fields fix merge. |
| v0.14.0 | 2026-06-11 | A11y fix round. |
| v0.13.0 | 2026-06-11 | Independent review fix round. |
| v0.12.0 | 2026-06-11 | Added Improvement Meta Prompt (#46). |
| v0.11.0 | 2026-06-11 | Phase 23B: Projects, Habits, Notes. |
| v0.10.0 | 2026-06-10 | Phase 23A: full product overhaul. |
| v0.9.0 | 2026-06-10 | Phase 22 redesign. |
| v0.8.0 | 2026-06-10 | Phase 21: UI/Design System overhaul. |
| v0.7.0 | 2026-06-08 | Phase 20: 3D docs. |
| v0.6.0 | 2026-06-08 | Phase 16: AI planning docs. |
| v0.5.0 | 2026-06-08 | Phase 11: supabase-plan, database-schema. |
| v0.4.0 | 2026-06-03 | Phase 4 complete. |
| v0.3.0 | 2026-06-03 | Phase 3 complete. |
| v0.2.0 | 2026-06-03 | Phase 2 complete. |
| v0.1.0 | 2026-06-03 | Initial index. |
