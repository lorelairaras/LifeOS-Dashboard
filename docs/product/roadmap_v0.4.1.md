# Product Roadmap — LifeOS

**Version:** v0.4.1
**Date:** 2027-01-01
**Owner:** Rory (Lorelai Raras)
**Author:** Claude (drafted from the owner's "Personalized Product Expansion Plan", 2026-12-10)
**Status:** Draft, awaiting owner review
**Supersedes:** roadmap_v0.4.0.md (in `docs/archive/product/`)

---

## 1. Vision

LifeOS is a personal workspace for everything I am, everything I am working on, and everything I want to become. It connects tasks, notes, career, learning, projects, goals and money in one place that I use every day, instead of seven separate tools.

Success is measured by usefulness, not by module count: fewer forgotten follow-ups, information found in one place, steady learning, projects finished.

---

## 2. Decisions that shape this roadmap

| ID | Decision | Source | Effect on the expansion plan |
|---|---|---|---|
| DEC-030 | LifeOS stays **frontend only**: no server, database, accounts or API keys. Data lives in the browser (localStorage). | Owner, 2026-12-10 ("No monorepo no db no backend all frontend") | The plan's items on authentication, authorization, database migrations and server-side secrets do not apply. Privacy comes from the data never leaving the device. Private records are imported in the browser and are never committed. |
| DEC-031 | Docs keep the current `docs/` folders and versioned filenames. | CLAUDE.md rule 8 (no numbered folder names) | The plan's `00-governance/`, `01-product/` layout is not adopted. The same documents live in `docs/product`, `docs/requirements`, `docs/architecture`, `docs/qa`. |
| DEC-032 | Feature IDs use the plan's `LIFE-<AREA>-NNN` form for new specs. | Expansion plan, section 7 | Existing `FR-`, `US-`, `TC-` IDs stay; new specs link to them. |
| DEC-033 | New specs follow the owner's Standard Confluence functional specification order. | `Obsidian Vault/Standard/Standard Confluence.md` | Applies to LIFE-IMPORT-001 onwards. |

Open decision for the owner: whether cross-device sync is ever wanted. Sync would need a backend, which DEC-030 rules out today.

---

## 3. Audit of the current app (Release 1 baseline, 2026-12-10)

| Module | State | Evidence |
|---|---|---|
| Home, Today | Working: due tasks, habits, daily note, weekly focus | TC-TD-*, e2e suite |
| Pages (knowledge) | Working: nested pages, block editor, templates, Markdown export, search | TC-PG-E01..E17 |
| Tasks | Working: table and board, drag and drop, undo | TC-IX-001..004 |
| Prompts, Projects, Budget, Habits, Job Tracker | Working, saved in the browser, undo on delete | e2e suite |
| Weekly Review | Working | e2e suite |
| AI Assistant | Placeholder only | — |
| Data safety | Backup download, restore, blank workspace, reset; input cleaned on read | TC-DP-* |
| Gates | typecheck, lint, 124 unit tests, 187 e2e passing on 2026-12-10 | QA log v0.30.0 |

Known limits: data is per browser and device; clearing site data deletes it; localStorage holds about 5 MB.

---

## 4. Releases

Each release is a working, tested increment. A release starts only when the one before it is stable.

The detailed order, requirements and owner decisions for R3 onward are in `remaining-work-plan_v0.1.0.md`.

| Release | Theme | Scope (first cut) | Status |
|---|---|---|---|
| R1 | Stabilize | Frontend-only migration, undo, shortcuts, drag and drop, docs current | Done on `chore/frontend-only` |
| R2 | Connected workspace, part 1 | Quick capture inbox (LIFE-INBOX-001); private Markdown folder import (LIFE-IMPORT-001) so the owner's knowledge system lives in Pages | Done (LIFE-INBOX-001, LIFE-IMPORT-001) |
| R3 | Connected workspace, part 2 | Links between records (task ↔ page ↔ project ↔ goal), favourites, recently opened, sidebar groups Work / Growth / Life / Knowledge | Planned |
| R4 | Career and learning | Career Hub on top of Job Tracker (experience ledger, STAR story bank, resume versions, job comparison); Learning Academy with the six mastery levels | Planned |
| R5 | Projects and goals | Project studio (brief, MVP, risks, decisions, milestones); goals linked to projects and tasks | Planned |
| R6 | Personal management | Budget goals and recurring costs, routines, life admin, journal and reviews | Planned |
| R7 | Optional AI | Only after the data is reliable; never required; never sent anywhere without explicit consent | Later |
| R8 | Continuous improvement | Customization, creative spaces, based on real use | Later |

### Feature backlog (owner reviewed, 2026-12-10)

The owner asked what else to add and liked this list. All items stay browser-only and free (DEC-030). Order is a suggestion; the owner picks what comes next.

| ID | Idea | What the owner gets | Standard or practice | Status |
|---|---|---|---|---|
| BL-01 | Install and offline | Install LifeOS like an app and use it without internet | W3C Web App Manifest, service workers (Progressive Web App) | Next suggested |
| BL-02 | Calendar (was: week planner) | Month, week and day views of tasks, follow-ups, habits and meals | ISO 8601 dates and weeks | Built (LIFE-WEEK-001 v0.2.0) |
| BL-03 | Password-protected backups | Backup files only the owner can open, plus a backup reminder | ISO 27001 A.8.13 (backup), A.8.24 (cryptography) | Password built, reminder open |
| BL-04 | Journal and mood | A short daily entry, with mood shown over time | Privacy by design (data stays on the device) | Backlog; fits R6 |
| BL-05 | Goals | Yearly or quarterly goals linked to projects, tasks and habits, with progress | OKR-style goal setting | Backlog; fits R5 |
| BL-06 | Subscriptions | Recurring costs in Budget with renewal dates and a monthly total | Uses existing budget data | Backlog; fits R6 |
| BL-07 | Flashcards | Study cards that return just before they would be forgotten | Spaced repetition | Backlog; fits R4 |
| BL-08 | Year in review | A summary across every module | Uses existing data | Backlog |
| BL-09 | On-device helpers | Rule-based "Summarise my week" and "Suggest next action"; no AI, no key | Replaces the hidden AI Assistant page (HD-004) | Backlog; owner decides when |

Monthly review: the owner rates usefulness 1–5 on information retrieval, responsibilities, career development, project execution, financial clarity and overall usefulness. Scores are a personal reflection tool, not measured data.

---

## 5. Private data rules

- The owner's vault (`Obsidian Vault/LorelaiRaras`, 94 Markdown files, about 1.1 MB, inventoried 2026-12-10) is imported **in the browser** through LIFE-IMPORT-001. Its contents are never copied into the repository, tests, screenshots or the public demo.
- Development and tests use synthetic fixtures only.
- The public demo keeps its made-up persona.

---

## 6. Standards-readiness check

| Item | Risk if certifying later (ISO 9001, ISO 27001, DPTM, SOC 2) |
|---|---|
| Personal data stays on device; no processor or transfer | Low. Revisit before any sync or AI feature (R7): needs a data-processing record, consent and retention rules. |
| Imported private files could hold employer or pay information | Medium. Mitigated by local-only import and the rule in section 5; backups are user-held files and should be stored securely. |
| Changes merged to `main` without PR review under standing approval | Medium. A certified change process (ISO 27001 A.8.32, SOC 2 CC8.1) needs reviewed PRs. |
| Requirements traceability (ISO 9001 8.3) | Low. Feature IDs link specs, TC IDs and the QA log. |

## 7. Documents for this roadmap

| Document | Standard followed | Can be generated without owner approval? |
|---|---|---|
| Feature specs (LIFE-IMPORT-001, LIFE-INBOX-001) | Owner's Standard Confluence spec; ISO 9001 8.3 traceability | Drafts yes; approval needs the owner |
| QA log, bug log, component guide, document index | ISO 9001 7.5 documented information | Yes (factual records) |
| This roadmap, product vision | ISO 9001 6.2 objectives | Draft only; owner decides priorities |
| Privacy notes for import | DPTM, ISO 27001 A.5.34 | Draft only; owner confirms what is private |

---

## Changelog

| Version | Date | Change |
|---|---|---|
| v0.4.1 | 2027-01-01 | BL-03: password for backups built. The reminder is still open. |
| v0.4.0 | 2026-12-11 | R2 marked done. Order, scope and owner decisions for R3 onward now live in `remaining-work-plan_v0.1.0.md`. |
| v0.3.0 | 2026-12-10 | Added the feature backlog BL-01..09 the owner reviewed; BL-02 (calendar) built. |
| v0.2.0 | 2026-12-10 | Rewritten from the owner's expansion plan: vision, decisions DEC-030..033, R1 audit, eight releases, private data rules, standards check. |
| v0.1.0 | 2026-06-03 | Initial roadmap created |
