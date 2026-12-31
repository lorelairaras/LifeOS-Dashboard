# Remaining Work Plan — Visual Tools and Open Items

**Version:** v0.2.3
**Date:** 2027-01-01
**Owner:** Rory
**Author:** Claude
**Status:** Draft, awaiting owner review
**Sources:** Owner's UI/UX research (sections 4–9); `uiux/design-direction_v0.1.9.md`; `product/roadmap_v0.4.1.md`.

---

## 1. Purpose

This is the single list of everything not yet built. Every open item in the design direction and the roadmap appears here with its order, scope, dependencies and what "done" means. If something is not in this document, it is either built or dropped.

The four ideas from the research (Canvas, Constellation, Sanctuary, My Room) are planned in detail in section 4. Section 5 covers the rest of the backlog. Section 6 lists checks that are still owed on work already merged.

## 2. Fixed constraints

These were decided earlier and apply to every item below.

| Constraint | Source |
|---|---|
| Frontend only: no backend, no database, no monorepo. Data stays in the browser. | Owner, 2026-12-10 |
| Free tools only; a paid tool needs the owner's approval first. | CLAUDE.md, Free Tools Rule |
| Plain feature names: Board, Links map, Focus mode, Illustrated home view. | Design direction DP-03 |
| No drag-only interactions; every action has a button or keyboard path (WCAG 2.5.7). | Accessibility pass |
| Heavy views (board, map, 3D) load only when opened. Core Web Vitals targets: LCP 2.5 s, INP 200 ms, CLS 0.1. | Design direction section 6 |
| One branch per feature: spec, tests, independent review, docs, merge. | CLAUDE.md |

## 3. Order

| Step | Item | ID | Size | Depends on |
|---|---|---|---|---|
| 1 | Focus mode | VT-03 | Small | Nothing |
| 2 | Links between records | R3 / LIFE-LINKS-001 | Medium | Nothing |
| 3 | Links map | VT-02 | Medium | Step 2 |
| 4 | Board | VT-01 | Large | Step 2; library decision DEC-034 |
| 5 | Illustrated home view | EX-01 | Medium | Steps 1–4 in regular use |
| 6 | 3D home view, ambient sound | EX-02, EX-03 | — | Deferred (entry criteria in 4.6) |

Reason for the order: Focus mode is useful every day and needs nothing new. Links are the data the map and the board both depend on; without them, lines drawn on a board would exist only on the board. The decorative views come last, after the working ones are in use.

## 4. Visual tools

### 4.1 Focus mode (VT-03)

**What it is:** one task, a timer and a notes field, with the rest of the app hidden.

| ID | Requirement |
|---|---|
| FR-FOCUS-01 | "Focus" on any task opens Focus mode for that task. A Focus entry in the command menu (Ctrl+K) lets the owner pick a task. |
| FR-FOCUS-02 | Shows the task title, a countdown timer (25 minutes by default, adjustable 5–90) with Start, Pause and Reset, and a notes field saved to the task. |
| FR-FOCUS-03 | Sidebar, header and notifications are hidden. Esc or "Leave focus" returns to the previous page and place. |
| FR-FOCUS-04 | When the timer ends: a visible message and a status announcement; no sound unless the owner turns it on. |
| FR-FOCUS-05 | "Mark done" completes the task and leaves Focus mode. |
| FR-FOCUS-06 | No scores, streaks or rewards. |

**Done when:** unit tests for the timer logic, browser tests for open, leave, notes saved and Mark done, axe check, 320 px check.
**Standards:** WCAG 2.2.1 (timing adjustable), 2.2.2 (pause), 4.1.3 (status messages).

### 4.2 Links between records (R3, LIFE-LINKS-001)

**What it is:** a task, page, project, prompt or job can point to any other record. Both ends show the link.

| ID | Requirement |
|---|---|
| FR-LINK-01 | A "Linked" section on each record's detail view lists its links, grouped by type, each opening the record. |
| FR-LINK-02 | "Add link" searches all records by title (reusing the command menu search) and adds the link. "Remove" deletes it. |
| FR-LINK-03 | Links are stored once, as pairs, in their own list (`record-links`, added to `DEMO_LISTS` in `src/lib/demoStore.ts` so backups include it; distinct from the Link Library's `links`). Both records show the link; neither record's own data changes. |
| FR-LINK-04 | Deleting a record removes its links; Undo restores them. |
| FR-LINK-05 | Backup export and import include links. Links to records that no longer exist are dropped on import and counted in the import summary. |
| FR-LINK-06 | Typing `[[` in a page offers the same search and inserts a link to the record. |

**Done when:** unit tests for the link store (add, remove, cascade delete, import clean-up), browser tests for adding, following and removing links from two record types, backup round trip.
**Standards:** ISO 27001 A.8.13 and DPTM data portability (links travel with the backup); WCAG 1.3.1 (links listed as real lists).

### 4.3 Links map (VT-02)

**What it is:** a diagram of how records connect, starting from one record.

**Approach (recommended):** a map centred on one record, showing its links and their links (two steps out), drawn with plain SVG. A full-library graph of every record is left out: with a few hundred records it becomes unreadable and needs a graph library. If the owner later wants the whole-workspace view, d3-force (ISC licence, free) is the candidate.

| ID | Requirement |
|---|---|
| FR-MAP-01 | "Show on map" from any record with links opens the map centred on it. |
| FR-MAP-02 | Nodes show title and type (icon and text, not colour alone). Selecting a node re-centres the map on it; Enter opens the record. |
| FR-MAP-03 | Arrow keys move between connected nodes; a list view of the same links sits beside the map (or above it on phones) as the accessible alternative. |
| FR-MAP-04 | Filters by record type. |
| FR-MAP-05 | Loads only when opened. |

**Done when:** browser tests for centring, keyboard movement, list alternative, filters; axe check; performance check with 500 sample records.
**Standards:** WCAG 1.1.1 and 1.3.1 (list alternative), 1.4.1 (not colour alone), 2.1.1 (keyboard).

### 4.4 Board (VT-01)

**What it is:** a free surface where existing records are placed as cards, arranged, grouped and linked. Several boards can exist (for example "Job search", "Q1 goals").

**Library decision (DEC-034, needs owner approval):**

| Option | Licence | Fit |
|---|---|---|
| React Flow (`@xyflow/react`) — recommended | MIT, free | Cards as nodes, links as edges, zoom and pan, keyboard support for selecting and moving nodes. Matches the existing React stack. |
| tldraw SDK | Licence conditions for production use; must be checked before any use | Strong freehand drawing, which LifeOS does not need. |
| Hand-built | — | Zoom, pan and hit-testing take weeks to get right. |

| ID | Requirement |
|---|---|
| FR-BOARD-01 | Boards list in the sidebar under Pages; create, rename, delete with Undo. |
| FR-BOARD-02 | "Add to board" places any record as a card showing its title, type and status. Cards open the record. A card is a view of the record, not a copy. |
| FR-BOARD-03 | Drawing a line between two cards creates a real record link (4.2), so it shows on both records and on the Links map. Removing the line asks whether to remove the link too. |
| FR-BOARD-04 | Text notes and group frames that belong only to the board. |
| FR-BOARD-05 | Every drag action has a keyboard and button path: select a card, move with arrow keys, "Link to…" from a menu. |
| FR-BOARD-06 | Board layout is saved in the browser and included in backups. |
| FR-BOARD-07 | Loads only when opened. |

**Done when:** decision record approved; unit tests for board storage; browser tests for add, move by keyboard, link, open, backup; axe check; bundle size of the board chunk recorded.
**Standards:** ISO 27001 A.5.19 (supplier risk: the library decision record), WCAG 2.5.7 and 2.1.1.

### 4.5 Illustrated home view (EX-01)

**What it is:** an optional picture of a room, where each object opens a module (the bookshelf opens Library, the desk opens Tasks). A different way into the same pages, never the only way.

| ID | Requirement |
|---|---|
| FR-ROOM-01 | Off by default; turned on in Settings. When on, it is a tab on Home beside the usual blocks. |
| FR-ROOM-02 | One SVG illustration that follows the colour theme. Each object is a real link with a visible label on hover and focus, and a text list of the same links below. |
| FR-ROOM-03 | Works with keyboard and screen reader in the same order as the text list. |
| FR-ROOM-04 | No motion beyond a focus highlight of 200 ms or less; none at all with reduced motion. |

**Entry criteria:** steps 1–4 have been in use for at least four weeks. The artwork needs the owner's approval of style before building.

### 4.6 Deferred: 3D home view (EX-02) and ambient sound (EX-03)

Not planned for building. They are reconsidered only if:

- EX-02: the illustrated home view is used most days for a month. It would be lazy-loaded and never required. The earlier 3D documents (`docs/3d/`) are kept for reference.
- EX-03: the owner asks for it. Off by default, only inside Focus mode, with free-licence audio.

## 5. Rest of the backlog

Each item gets its own spec and branch when its turn comes. Statuses here replace the scattered notes elsewhere.

| ID | Item | Status | Next action |
|---|---|---|---|
| LP-01 | Show the real product in the landing hero | Not started | After step 1: reuse the landing views demo pattern with sample data. |
| VT-04 | Collections as covers (Shelves and Library) | Partial | Shelves use a card grid without cover images; Library is a list. Add an optional cover image to shelf cards and a card view to Library. Small; can go any time. |
| R3 | Favourites and recently opened | Planned | With step 2: star any record; a "Recent" list in the command menu and on Home. Small. |
| R3 | Sidebar groups Work / Growth / Life / Knowledge | Planned | The sidebar today groups Work / Life / Reflect / More. Regroup after step 2, when Pages, Links map and Board need a home. Owner confirms the group names. |
| UX-07 | Reorder pages by dragging, with a keyboard alternative | Backlog | Board cards already support this; pages use a "Move to" action only. Small. |
| UX-13 | Resize Home blocks | Dropped | Blocks already adapt to the screen width; left out in LIFE-HOME-001. Revisit only if asked. |
| VT-05 / R4 | Career Hub and Learning Academy: experience ledger, STAR story bank, resume versions, job comparison, learning paths with six mastery levels | Planned | After step 3, since it relies on links. Needs a design discussion. |
| BL-05 | Goals linked to projects and tasks | Built (LIFE-GOALS-001) | Owner validates. Habits as goal links stay in the backlog. |
| R5 | Project studio (brief, MVP, risks, decisions, milestones) | Planned | After step 2. |
| R6 / BL-04, BL-06 | Journal and mood; budget goals and subscriptions (recurring costs); routines; life admin (renewals, documents, appointments) | Planned | Independent; small items, one spec each. |
| BL-01 | Install and offline (Progressive Web App) | Next suggested | Independent; can go any time. |
| BL-03 | Password-protected backups and a backup reminder | Partial | Password built (LIFE-BACKUP-001). The reminder is still to do. Small. |
| BL-07 | Flashcards with spaced repetition | Backlog | Part of R4. |
| BL-08 | Year in review | Backlog | After R5 and R6, when there is enough data. |
| BL-09 | On-device helpers ("Summarise my week") | Backlog | Owner decides when. |
| R7 | Optional AI | Later | Only after the data is reliable; never required. |
| R8 | Continuous improvement | Ongoing | Driven by real use. |
| ENG-01 | Move to Node 22 or 24 (Node 20 reached end of life in April 2026): `engines`, the CI quality job, and GitHub Actions to their current major versions. The browser-test job uses the Node in the Playwright image. | Built | Node 24. |
| SEC-A1 | Remove the browser AI key path | Built | "Improve with AI" was removed. |
| AUD-01 | Tasks, Jobs and Projects save only edited fields, as Goals does | Built | Shared code: `src/hooks/usePanelEdit.ts`. |
| AUD-06 | The same for the dialog forms: Prompts, Budget, Food, Library, Music, Watch and Read | Built | Part of LIFE-SAVE-001, which also fixed AUD-02, AUD-07, AUD-08 and AUD-09. |
| AUD-04 | Rewrite the data model and architecture documents for the browser-only app | Backlog | Can be drafted from the code. |
| PERS-01 | Import review for ZIP files and mixed content | Planned | Personalization plan, section 5. |
| ENG-02 | Keep the Playwright image tag in `.github/workflows/ci.yml` equal to `@playwright/test` in `package.json` when upgrading either. | Rule | Checked in each dependency update. |

Planning prompts from earlier phases (`archive/product/phase-25-improvement-meta-prompt_v0.1.0.md` and the other meta prompts in `docs/archive/product/`) are historical. Anything still open from them is covered by this table.

## 6. Checks owed on merged work

| Check | Applies to | How |
|---|---|---|
| Live site after the latest pushes | All merges since 2026-12-10 (none deployed until the CI fix BUG-CI-01) | Open the GitHub Pages site and check Home, Settings, a page with "Open beside", and the landing demo. |
| Screen reader | Home layout announcements, landing demo, split view | NVDA on Windows (free). |
| Firefox and WebKit | Features since the accessibility pass | `ALL_BROWSERS=1 npx playwright test`. |
| Safari on a Mac | Density, scroll restore | Owner's device, when available. |
| Flaky test TC-WK-E02 (calendar, mobile) | BUG-LAND-04 | Run the calendar spec with `--repeat-each=10`; fix if it fails again. |

## 7. Decisions needed from the owner

| # | Decision | Recommendation |
|---|---|---|
| 1 | The order in section 3 | Approve as written. |
| 2 | What the Board is for in a normal week (shapes FR-BOARD scope) | Answer before step 4 starts. |
| 3 | DEC-034: React Flow for the Board | Approve; MIT licence, no cost. |
| 4 | Links map: one-record view only (no whole-workspace graph) | Approve; revisit after use. |
| 5 | Illustrated home view: build at all, and art style | Decide after step 4. |

## 8. Standards readiness

- **ISO 9001 (8.3 design and development):** each item has requirement IDs and a definition of done; specs and test IDs follow when work starts.
- **ISO 27001 / SOC 2:** no new data leaves the browser. The Board library needs a supplier decision record (A.5.19). Backups gain links and board layouts (A.8.13).
- **DPTM:** no personal data collected; links and boards export with the owner's backup.
- **WCAG 2.2 AA:** every visual view has a text or list alternative and a keyboard path. No rework expected at audit if these requirements hold.

## 9. Documents: automatic or owner approval

| Document | Standard followed | Can be generated without approval? |
|---|---|---|
| Feature specs for steps 1–3 | The feature spec template used by existing specs (for example `requirements/features/home-layout_v0.1.0.md`); WCAG 2.2 | Yes, drafted; owner reviews scope |
| DEC-034 Board library decision | ISO 27001 A.5.19 | Draft yes; owner approves |
| QA log, bug log, document index entries | ISO 9001 7.5 document control | Yes |
| Art direction for the home view | — | No; owner decides |

## Changelog

| Version | Date | Change |
|---|---|---|
| v0.2.3 | 2027-01-01 | BL-03: password for backups built. The reminder is still open. |
| v0.2.2 | 2026-12-31 | AUD-06 built as part of LIFE-SAVE-001. |
| v0.2.1 | 2026-12-28 | ENG-01, SEC-A1 and AUD-01 built. Added AUD-06. |
| v0.2.0 | 2026-12-28 | Goals built. Added SEC-A1, AUD-01, AUD-04 and PERS-01 from the audit and personalization plan. |
| v0.1.1 | 2026-12-11 | Added ENG-01 (Node upgrade) and ENG-02 (Playwright version rule); live-site check covers every merge since 2026-12-10. |
| v0.1.0 | 2026-12-11 | Created: plan for Focus mode, links, Links map, Board, home view; consolidated backlog (including favourites, recents, sidebar groups, page reordering, dropped block resizing); owed checks; owner decisions. Independent review fixes applied before merge. |
