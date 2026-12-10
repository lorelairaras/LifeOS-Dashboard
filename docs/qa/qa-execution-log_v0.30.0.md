# QA Execution Log — LifeOS Portfolio Dashboard

**Version:** v0.30.0
**Date:** 2026-12-10
**Author:** Rory (logged by Claude)
**Status:** Active
**Supersedes:** qa-execution-log_v0.29.0.md

> Scope:
> - Frontend only: Supabase, auth and Vercel removed; every module saves to browser storage.
> - Interactivity: undo toasts, keyboard shortcuts dialog, board drag and drop.
> - Landing: before/after comparison, module accordion, hero pointer tilt.
>
> Branch: `chore/frontend-only`.

---

## Phase 30 — Frontend only, interactivity, landing effects

### What changed

| Area | Change |
|---|---|
| Data | `useLocalCollection` replaces the Supabase hooks for tasks, prompts, jobs, budget, projects and habits. Pages stay in `PagesProvider` (local only). `/login` and `/signup` redirect to `/dashboard`. |
| Undo | Deleting a task, prompt, application, budget entry, project, habit or page shows a toast with Undo. Ticking a task done (Today, Tasks) and moving a board card also offer Undo. Ctrl/Cmd+Z runs the newest Undo when not typing. "This cannot be undone" copy removed. |
| Shortcuts | `ShortcutsDialog`: Ctrl/Cmd+/, a sidebar row and a Ctrl+K action. |
| Boards | Tasks, Job Tracker and Projects boards: drag a card by its grip to another column. |
| Landing | `BeforeAfter` slider (scattered apps vs LifeOS), the module list as an accordion on wide screens, `TiltOnPointer` on the hero mockup. Stale "behind login" copy fixed (BUG-IX-03). |
| Docs | README v2.0.0, tech stack v1.0.0, component guide v0.4.0, bug log v0.8.0, document index v0.25.0. |

### New test cases

| ID | What it checks |
|---|---|
| TC-IX-001 | Deleting a task offers Undo; the restored task survives a reload |
| TC-IX-002 | Ticking a task off on Today is undone by Ctrl+Z |
| TC-IX-003 | Ctrl+/ opens the shortcuts dialog; Esc closes it |
| TC-IX-004 | Dragging a task card to In progress changes its status; Undo puts it back (desktop only) |
| TC-IX-005 | The before/after slider moves with arrow keys and Home |
| TC-IX-006 | All seven modules in the accordion link to their pages and keep their summaries |
| TC-IX-007 | Reduced motion turns the hero tilt off |
| TC-IX-008 | Undo still works after moving to another page |

### Gates run (before review)

| Gate | Command | Result |
|---|---|---|
| TypeScript | `npm run typecheck` | PASS (0 errors) |
| ESLint | `npm run lint` | PASS (0 warnings) |
| Unit | `npx vitest run` | PASS: 124 tests |
| Build | `npm run build` | PASS |
| E2E | `npx playwright test` (chromium + mobile-chrome) | PASS: 187 passed, 3 skipped. Skips: TC-IX-004 on mobile (drag is a pointer interaction; phones use the edit form), plus existing desktop-only checks. |

### E2E history this phase

| Run | Result | Cause | Fix |
|---|---|---|---|
| 1 | TC-IX-002 failed | Toast text missing the task name | BUG-IX-01 |
| 2–5 | TC-IX-004 failed | Drag from the card title does not start; then the test grabbed the next card | BUG-IX-02 (grip, ref), BUG-IX-04 (test grabs near the grip's top) |
| 6 | All pass | — | — |

### Manual checks

- Landing at 1440×900 and 375×812: slider, accordion hover and layout checked in the browser pane; no sideways scroll at 375.
- Not checked by hand: a real mouse drag on the boards (the browser pane cannot perform native drags; covered by Playwright only), Safari and Firefox.

### Independent review

A separate agent with no part in the work reviewed `git diff main...HEAD` (src, tests). It ran typecheck, lint and unit tests (all passing) and reported 11 findings.

| # | Finding | Severity | Verdict | Outcome |
|---|---|---|---|---|
| 1 | Undo did nothing after leaving the page (each page held its own copy of the data) | High | Confirmed; reproduced by TC-IX-008, which fails on the old hook | Fixed: one shared store per list (BUG-IX-05) |
| 2 | Backup left out Weekly Review answers; reset left them behind | High | Confirmed | Fixed: backed up, restored and cleared (BUG-IX-06) |
| 3 | Home "weekly focus" could never be set | Medium | Confirmed | Fixed: reads Weekly Review's next-week focus (BUG-IX-07) |
| 4 | Accordion clipped names; summaries unreachable on touch tablets | Medium | Confirmed | Fixed: accordion only on wide screens with a mouse; names truncate (BUG-IX-08) |
| 5 | Ctrl+Z ignored after ticking a checkbox | Medium | Plausible | Fixed: only text inputs count as typing |
| 6 | Ctrl+Z undid things behind an open dialog | Medium | Plausible | Fixed: ignored while a dialog is open |
| 7 | Restored page could be hidden under a deleted parent | Low | Plausible | Fixed: lifted to the top level (BUG-IX-09) |
| 8 | Deleting a page during typing can drop the last ~400 ms of edits from Undo | Low | Plausible | Open: logged as a known limit |
| 9 | Toast Undo hard to reach by keyboard | Low | Plausible | No change: hover and focus already pause the timer; Ctrl+Z is listed in the shortcuts dialog |
| 10 | Dead code (`useTasks.toggleDone`, drop fallback) | Low | Confirmed | Removed |
| 11 | Slider captured swipes on touch; mockup label repeated | Low | Plausible | Swipe fixed (`touch-pan-y`); repeated label left as is |

Gates after fixes: typecheck 0 errors, lint 0 warnings, 124 unit tests, build PASS, Playwright 189 passed and 3 skipped.

### Standards-readiness notes

- ISO 27001 / SOC 2: no server, no secrets, no data leaves the browser. Backups are user-held JSON files.
- DPTM: what is stored and where is stated in the dashboard banner, Settings and the landing page.
- ISO 9001: every new behaviour has a TC ID, bugs are logged, and the review was done by a separate agent.
- Change control: work is merged to `main` directly under the owner's standing approval; a certified process would need PR review first (see tech stack v1.0.0).

## Changelog

| Version | Date | Change |
|---|---|---|
| v0.30.0 | 2026-12-10 | Phase 30: frontend only, undo toasts, shortcuts, board drag and drop, landing effects; gates, e2e history, review outcomes. |
| v0.29.0 | 2026-12-10 | Phase 29: templates, sidebar choices, Ctrl+K quick actions, rebuilt Today; review outcomes. |
| v0.28.0 | 2026-12-10 | Phase 28: browser-only workspace with backup/restore, page-body search, CI with e2e and gated deploys. |
