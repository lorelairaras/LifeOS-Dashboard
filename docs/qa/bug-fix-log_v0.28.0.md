# Bug Fix Log — LifeOS Portfolio Dashboard

**Version:** v0.28.0
**Date:** 2027-01-02
**Author:** Claude (logged), reported by Rory
**Status:** Active — updated when bugs are found and fixed
**Supersedes:** bug-fix-log_v0.27.0.md (in `docs/archive/qa/`)

> Merge note: `bug-fix-log_v0.2.0.md` was created independently on two parallel
> branches — `fix/dialog-focus-a11y` (BUG-A11Y-01, merged to main) and
> `fix/cleared-fields-persistence` (BUG-23C-01). This v0.3.0 is the reconciled
> cumulative reference list holding both. The v0.2.0 file is preserved unchanged.

---

## Log Format

```
## BUG-BACKUP-01 (Phase 52)

| ID | Problem | Severity | Fix | Verified by |
|---|---|---|---|---|
| BUG-BACKUP-01 | The backup file was named after the day in universal time. In the Philippines a backup made before 8 in the morning carried yesterday's date | Low | The name uses the owner's own day. The time inside the file did not change | TC-BACKUP-E11, E12. Both failed before the fix |

## BUG-LINK-01 to BUG-LINK-03 (Phase 55)

| ID | Problem | Severity | Fix | Verified by |
|---|---|---|---|---|
| BUG-LINK-01 | The address of a job or project from a restored backup became a link without a check. A file from someone else could hold one that runs code | Low | Only addresses that start with http:// or https:// are shown as links | TC-LINK-E01. Failed before the fix |
| BUG-LINK-02 | The job form accepted any text as an address | Low | It says what is wrong. An odd address from before does not stop other changes | TC-LINK-E02, E03 |
| BUG-LINK-03 | A sample project with "#" as its address could not be saved, and neither could one with an odd address from before. Found in review | Low | "#" counts as no address, and an odd one from before does not stop other changes | TC-LINK-E04. Failed before the fix |

Still open: a page from someone else's backup can hold a picture, sound or video that is loaded from another site when the page opens. That site then learns of the visit. Whether pages may show such files is a decision of the owner.

## BUG-SAVE-14, BUG-A11Y-15 to 18 and BUG-PRIV-01 (Phase 53)

| ID | Problem | Severity | Fix | Verified by |
|---|---|---|---|---|
| BUG-SAVE-14 | Words typed in the last half second were lost when a browser closed the tab without the event "beforeunload". Phones often do this. One Firefox test also lost them | High | Typing is also saved when the page is hidden or left | TC-SAVE-E41, E42, TC-PG-E15 |
| BUG-A11Y-15 | Safari does not focus a clicked button, so after a dialog or panel closed, the keyboard started at the top of the page | Medium | The clicked button gets the focus | TC-A11Y-002, 003, TC-GOAL-E08, TC-PANEL-E01, TC-UI-032 in Safari's engine |
| BUG-A11Y-16 | In Firefox, a wrong backup password did not bring the focus back to the field | Low | It waits until the error is on screen | TC-BACKUP-E03 in Firefox |
| BUG-A11Y-17 | The page text, the list of blocks and the block type menu had no name for a screen reader | Medium | Each has a name | TC-A11Y-E06 to E08 |
| BUG-A11Y-18 | The field for a tag was 18 pixels high, and the smallest allowed is 24 | Low | 24 pixels | TC-A11Y-E06 |
| BUG-PRIV-01 | A site that holds a picture in a page was told the address of LifeOS | Low | The address is no longer sent | TC-PRIV-E03 |

## BUG-SAVE-01 to BUG-SAVE-13 (Phase 50, faults that lost work)

| ID | Problem | Severity | Fix | Verified by |
|---|---|---|---|---|
| BUG-SAVE-01 | Each tab saved its own copy of a whole list, so the last tab removed what the others had saved (AUD-08) | High | Changes are applied to the newest stored list | TC-SAVE-U01 to U07, E01 to E14 |
| BUG-SAVE-02 | Dialog forms saved every field (AUD-06) | Low | Only edited fields are saved; a conflict offers the other version | TC-SAVE-E07 to E10 |
| BUG-SAVE-03 | Undo in a side panel removed later typing (AUD-07) | Low | The form keeps it | TC-SAVE-E11 to E13 |
| BUG-SAVE-04 | The last words typed before deleting a page were missing after Undo (AUD-02) | Low | They are saved before the deletion | TC-SAVE-E06 |
| BUG-SAVE-05 | Typing in a page deleted in another tab was lost | High | The page stays on screen and can be restored | TC-SAVE-E17, E29 |
| BUG-SAVE-06 | Showing the other tab's text let Ctrl+Z remove it. Found in review, before release | High | Left out of this tab's undo history | TC-SAVE-E18, E19 |
| BUG-SAVE-07 | Several table cells changed in one save arrived damaged in the other tab, and could be saved that way. Found in review, before release | High | The exact change is applied, then compared with the stored page | TC-SAVE-E25 |
| BUG-SAVE-08 | A refused save was called saved, was missing from the backup, and could replace newer work (AUD-09) | Medium | Says "Not stored yet"; combined with newer saves; in the backup | TC-SAVE-U08 to U11, E22, E23, E31 |
| BUG-SAVE-09 | The offer to get the other version back could be pushed out by other messages, or had no Undo. Found in review, before release | Medium | It stays until closed, and Undo never removes later words | TC-SAVE-E26 to E28, E32 |
| BUG-SAVE-10 | Closing within half a second of typing gave no warning when storage was full | Low | The closing check saves recent typing first. A first repair did not work, and E30 caught it | TC-SAVE-E30 |
| BUG-SAVE-11 | "Restore the page" could drop the words it offered, or not appear at all. Found in review, before release | Medium | Words are saved over a page that is already back; the offer stays on every screen | TC-SAVE-E33, E34, E37 |
| BUG-SAVE-12 | Taking a version of something deleted since, or half stored, could lose the other version. Found in review, before release | Low | The record comes back, and Undo returns your own version | TC-SAVE-U12, E38 to E40 |
| BUG-SAVE-13 | The cursor could jump on pages stored without block ids, and many messages could fill a phone screen. Found in review, before release | Low | Matching blocks keep their ids; messages take at most half the screen | TC-SAVE-E35, E36 |

## BUG-AUD-01 and BUG-AUD-02 (Phase 49, audit items)

| ID | Problem | Severity | Fix | Verified by |
|---|---|---|---|---|
| BUG-AUD-01 | Saving a task, job application or project wrote every field, so an edit made in another tab was lost (AUD-01) | Medium | All four side panels share `usePanelEdit`, which writes only the fields edited there | TC-EDIT-001 to 003, TC-TABS-E01 to E04. E01 to E03 failed when the old behaviour was put back |
| BUG-AUD-02 | The optional prompt AI read its key from a value that Vite copies into public files (SEC-A1). No key was ever set in the published build | High if used | Feature and key code removed | TC-SEC-001; no AI code in the built files |

## BUG-GOAL-01 to BUG-GOAL-07 (Phase 48, independent review)

| ID | Problem | Severity | Fix | Verified by |
|---|---|---|---|---|
| BUG-GOAL-01 | Undo on one record cleared unsaved typing in another (Tasks, Jobs, Projects and Goals); a refused Undo gave no message | Medium | The form resets only if that record is open and the Undo was applied; otherwise a message says why | TC-GOAL-E06, E07 |
| BUG-GOAL-02 | Restoring an older backup removed newer lists without naming them | Medium | The confirmation names each list that would be lost, and Weekly Review answers | TC-GOAL-009, E10 |
| BUG-GOAL-03 | Saving a goal overwrote links added in another tab | Medium | Goals saves only edited fields and merges link changes. Tasks, Jobs and Projects still save every field (AUD-01) | TC-GOAL-010 to 012, E07, E11, E12 |
| BUG-GOAL-04 | Archiving a finished project lowered goal progress | Medium | Archived projects are not counted | TC-GOAL-008 |
| BUG-GOAL-05 | Keyboard focus was lost after adding the first goal or deleting one | Low | Focus moves to Add Goal | TC-GOAL-E08 |
| BUG-GOAL-06 | Years before 1900 or after 9999 were accepted, then shown wrongly or dropped | Low | The form refuses them | TC-GOAL-E09 |
| BUG-GOAL-07 | Target date was cut off in the side panel; line breaks were not shown; period said "This month" for old goals; form ids could repeat | Low | Two columns, line breaks kept, plain period names, unique ids | Visual check, TC-GOAL-E05 |

## BUG-TEST-03

- **Date found:** 2026-12-28
- **Found in:** Phase 48 | TC-WK-E04
- **Severity:** Low (test only), but it would have blocked every deploy in the last days of a month
- **Description:** The month view test failed on desktop and mobile.
- **Root cause:** Late in a month, next month's grid still shows today's cell, whose name contains "today". The test looked for a button named "Today" without an exact match and found two.
- **Fix applied:** The test matches the name exactly.
- **Date fixed:** 2026-12-28
- **Verified by:** TC-WK-E04 on desktop and mobile
- **Status:** Fixed

---

## BUG-[ID]
Date found: [date]
Found in: [phase] | [test ID if applicable]
Severity: Critical | High | Medium | Low
Description: [what is broken]
Root cause: [why it happened]
Fix applied: [what was changed]
Date fixed: [date]
Verified by: [test ID or manual confirmation]
Status: Open | Fixed | Won't Fix
```

> Note: bugs found during the Phase 22–23B QA rounds were recorded inline in the
> QA execution logs (e.g. BUG-23B-03 in `qa-execution-log_v0.17.0.md`). From v0.2.0
> onward, bugs are also logged here as the single reference list.

---

## BUG-A11Y-01

- **Date found:** 2026-06-11
- **Found in:** A11y fix round (branch `fix/dialog-focus-a11y`) | TC-A11Y-003
- **Severity:** Medium
- **Description:** Modal's newly added focus restore returned focus to `<body>` instead of the triggering element after close, for every Modal hosting a form (all current uses). Caught by the independent reviewer and confirmed by TC-A11Y-003 failing on chromium and mobile-chrome (2 failed / 84 passed).
- **Root cause:** The opener was captured via `document.activeElement` inside a passive `useEffect`. Every form rendered inside Modal sets `autoFocus` on its first field, and React applies `autoFocus` during the commit phase — before passive effects run — so the captured "opener" was actually the form's first input. That input is unmounted on close, the `isConnected` guard short-circuited, and focus silently dropped to `<body>`.
- **Fix applied:** Both `Modal.tsx` and `ConfirmDialog.tsx` now capture the opener at the `isOpen` false→true transition during render (before children commit), restoring it in the focus effect's cleanup with an `isConnected` guard.
- **Date fixed:** 2026-06-11
- **Verified by:** TC-A11Y-003 + TC-A11Y-004 — full suite 88/88 PASS (chromium + mobile-chrome)
- **Status:** Fixed

---

## BUG-23C-01

- **Date found:** 2026-06-11
- **Found in:** Post-23B hardening | reported by Rory; same root cause as Phase 23B independent-review finding #3 (which fixed `useProjects` only)
- **Severity:** High — clearing an optional field on an existing record is impossible in authenticated Supabase mode; no user workaround
- **Description:** Editing a job, task, prompt, or budget entry and clearing an optional field (location, jobType, jobUrl, notes, dateApplied, followUpDate, description, dueDate, useCase, budget notes) appeared to succeed, but the stale value silently survived in the database. On reload the cleared value reappeared.
- **Root cause:** Edit forms submit every field and map cleared optional fields to `undefined` (e.g. `JobForm.tsx` `location: form.location.trim() || undefined`). The update paths in `useJobs`, `useTasks`, `usePrompts`, and `useBudget` built the UPDATE payload with `toDb()`, which drops `undefined` keys — so the cleared column was never included in the UPDATE statement. `toDbUpdate()` (maps `undefined` → `NULL`) existed since the Phase 23B review but was applied only in `useProjects`.
- **Fix applied:**
  - `useJobs`, `useTasks`, `usePrompts`, `useBudget`: update paths switched from `toDb(changes)` to `toDbUpdate(changes)`.
  - `useNotes`: also switched (behaviour-identical today since `NoteInput` has no optional fields; prevents silent recurrence if one is added).
  - Demo-mode reducer paths untouched — explicit-`undefined` spread already cleared fields in memory, so demo and Supabase modes now behave consistently.
  - Regression pins added: unit tests for `toDb`/`toDbUpdate`/`fromDb` semantics (`src/lib/supabaseHelpers.test.ts`), a call-site contract test asserting every hook's update path uses `toDbUpdate` (`src/lib/supabaseUpdateContract.test.ts`, mutation-tested — reverting any hook to `toDb` fails it), and E2E TC-JT-006 (create → set location → edit → clear → save → reopen → field empty).
- **Date fixed:** 2026-06-11
- **Verified by:** TC-JT-006 (E2E), `supabaseUpdateContract.test.ts` (6 unit), `supabaseHelpers.test.ts` (8 unit), full suite reruns (typecheck, lint, vitest, Playwright) on branch `fix/cleared-fields-persistence`; independent review agent (reviewer ≠ author)
- **Status:** Fixed

---

## BUG-UI-01

- **Date found:** 2026-12-10
- **Found in:** Notion-style workspace UI (branch `feat/notion-workspace-ui`) | TC-JT-005, TC-A11Y-002, TC-PR-004 (mobile-chrome)
- **Severity:** Medium — page scrolled sideways on phones; on mobile, dialog buttons could not be clicked in tests
- **Description:** After the switch to table views, `/dashboard/jobs` measured 531px wide in a 390px viewport. On the Pixel 5 project, the dialog overlay intercepted clicks on Cancel/Delete.
- **Root cause:** `DataTable` wraps its table in `overflow-x-auto`, but the wrapper had no positioning context. The `sr-only` header label (absolutely positioned) escaped the scroll container and widened the document.
- **Fix applied:** The `DataTable` wrapper is now `relative overflow-x-auto`, so the table scrolls inside its own box. The dialog-click failures cleared with the same fix (inferred: they no longer reproduce after it; no separate change was made).
- **Date fixed:** 2026-12-10
- **Verified by:** Targeted rerun 28/28 PASS, then full Playwright 112/112 PASS (chromium + mobile-chrome)
- **Status:** Fixed

---

## BUG-UI-02

- **Date found:** 2026-12-10
- **Found in:** Notion-style workspace UI | TC-JT-003
- **Severity:** Low — screen readers announced the filter dropdowns without a name
- **Description:** The new `FilterSelect` showed its label visually ("Status: All") but the `<select>` had no accessible name.
- **Root cause:** The label text was a sibling span, not linked to the control.
- **Fix applied:** `FilterSelect` passes `aria-label={label}` to the `<select>`. TC-JT-003 now uses the dropdown (`getByRole('combobox', { name: 'Status' })`) instead of the retired status pill buttons.
- **Date fixed:** 2026-12-10
- **Verified by:** TC-JT-003 PASS on both projects
- **Status:** Fixed

---

## BUG-UI-03

- **Date found:** 2026-12-10
- **Found in:** Notion-style workspace UI | `src/styles/palette.test.ts` (before release)
- **Severity:** Medium — WCAG 2.2 AA contrast failure
- **Description:** Light-theme `muted` and `rose` text failed 4.5:1 on the sidebar and hover surfaces (4 assertions).
- **Root cause:** Initial values were picked against the page background only.
- **Fix applied:** muted `#646B61`, rose `#825E6C`; spec doc updated. The contrast test now covers every text token on every surface in both themes.
- **Date fixed:** 2026-12-10
- **Verified by:** `palette.test.ts` PASS (part of vitest 112/112)
- **Status:** Fixed

---

## BUG-UI-04

- **Date found:** 2026-12-10
- **Found in:** GitHub Pages deploy review
- **Severity:** Medium — deep links rendered, but with HTTP 404 status (bad for bookmarks, link previews and crawlers)
- **Description:** Opening e.g. `/LifeOS-Dashboard/dashboard/tasks` directly was served by the `404.html` SPA fallback with a 404 status.
- **Root cause:** Only `404.html` existed; no route had its own `index.html`.
- **Fix applied:** `scripts/spa-routes.mjs` copies `index.html` into a folder per router path and still writes `404.html` for unknown paths. The deploy workflow runs it. TC-UI-050 keeps the route list in step with `router.tsx`.
- **Date fixed:** 2026-12-10
- **Verified by:** TC-UI-050 PASS; build generated 14 route entry points. Live 200 status not yet checked (needs a deploy).
- **Status:** Fixed (deploy verification pending)

---

## BUG-UI-05

- **Date found:** 2026-12-10
- **Found in:** Independent review | now pinned by TC-UI-031
- **Severity:** High — typed form data lost with no undo
- **Description:** With a form dialog open, Ctrl+K opened search on top; pressing Esc closed both dialogs.
- **Root cause:** The global shortcut ignored open dialogs, and the palette's and Modal's Escape listeners both fired (no `stopPropagation`).
- **Fix applied:** Shortcut ignored while another `aria-modal` dialog is open; the palette's Escape listener runs in the capture phase and stops propagation.
- **Date fixed:** 2026-12-10
- **Verified by:** TC-UI-031 PASS; full Playwright 118/118
- **Status:** Fixed

---

## BUG-UI-06

- **Date found:** 2026-12-10
- **Found in:** Independent review | now pinned by TC-UI-032
- **Severity:** Medium — keyboard users lost their place
- **Description:** Tab left the search dialog into the page behind it, and closing it dropped focus to `<body>`.
- **Fix applied:** Opener captured on first render and refocused on close; Tab kept on the search box (its only control).
- **Date fixed:** 2026-12-10
- **Verified by:** TC-UI-032 PASS
- **Status:** Fixed

Further review items fixed without separate IDs (UX/a11y polish): see QA log v0.26.0, "Independent review".
Open (pre-existing on main): mobile navigation drawer has no Escape or focus trap.

---

## BUG-PG-01
Date found: 2026-12-10
Found in: Slice 2 (pages) | manual check in browser, then TC-PG-E02
Severity: High
Description: In demo mode, every reload showed "Page not found" and the pages list was empty.
Root cause: The save effect ran in the same commit as the load effect, while state still held the initial empty list, and stored `[]`.
Fix applied: Demo pages are written from a synchronous state mirror when they load and on every change. The effect-based save was removed.
Date fixed: 2026-12-10
Verified by: TC-PG-E02, TC-PG-E06, TC-PG-E15
Status: Fixed

## BUG-PG-02
Date found: 2026-12-10
Found in: Slice 2 | independent review #3
Severity: High
Description: Text typed less than 500 ms before a reload or tab close was lost, and so was a title change.
Root cause: The unload flush only dispatched a React action. The localStorage write ran in an effect that never ran during unload, and the title had no unload flush at all.
Fix applied: Demo saves write synchronously. The title flushes on `beforeunload` as well as on unmount.
Date fixed: 2026-12-10
Verified by: TC-PG-E15
Status: Fixed

## BUG-PG-03
Date found: 2026-12-10
Found in: Slice 2 | independent review #2, #4, #6
Severity: Medium
Description: In Supabase mode:
- An update could reach the server before the page's insert and silently match 0 rows.
- A failed delete restored a stale snapshot over newer edits and still navigated away.
- A change of account could leave the previous user's pages on screen.
Root cause: Remote writes were not ordered per page. The rollback used a whole-list snapshot. The load effect depended on `remote` only, not the user id.
Fix applied:
- A write queue per page.
- Updates use `.select('id')` and treat 0 rows as an error.
- The rollback re-adds only the rows that were removed.
- `deletePage` returns success, and the view navigates only on success.
- Loading resets state, depends on `user.id`, and ignores responses that arrive stale.
Date fixed: 2026-12-10
Verified by: Code review and typecheck. No live Supabase project is available, so Supabase mode has no automated test (see QA log).
Status: Fixed (unverified against a live database)

## BUG-PG-04
Date found: 2026-12-10
Found in: Slice 2 | independent review #5
Severity: Medium
Description: Opening a migrated note saved it straight away. It cleared `contentMd` and changed `updatedAt` without any edit.
Root cause: Converting Markdown with `replaceBlocks` fires the editor's `onChange`.
Fix applied: Changes made during the conversion are ignored, so `contentMd` stays the source until the user's first real edit.
Date fixed: 2026-12-10
Verified by: TC-PG-E16
Status: Fixed

## BUG-PG-05
Date found: 2026-12-10
Found in: Slice 2 | independent review #1, #7
Severity: Medium
Description: Re-running migration 003 brought back notes the user had deleted as pages. The update policy also allowed parent cycles.
Root cause: The copy skipped notes only by `pages.id`. Nothing checked ancestry.
Fix applied: A `page_note_imports` record table (RLS on, no client policies), plus a `pages_no_cycle` trigger.
Date fixed: 2026-12-10
Verified by: SQL review only. Not run against a live database.
Status: Fixed (unverified against a live database)

## BUG-PG-06
Date found: 2026-12-10
Found in: Slice 2 | independent review #8, #9, #10
Severity: Low
Description:
- Demo rows were read without checking their shape.
- The icon picker had no Escape, outside-click or focus handling.
- `aria-current` was on the breadcrumb `li`.
- The article label pointed at the textarea.
- The export URL was revoked straight after `click()`.
Fix applied:
- `toPage()` validates stored rows and lifts orphaned pages to the top level.
- A new `IconPicker` component.
- `aria-current` moved to the current item.
- The article has an `aria-label` with the title.
- The export URL is revoked after a delay.
Date fixed: 2026-12-10
Verified by: TC-PG-E17, the TC-PG-E suite
Status: Fixed

---

## BUG-UI-07
Date found: 2026-12-10 | Found in: landing review | Severity: Medium
Description: Status tags in the landing mockups (and any `/8` or `/12` tint) had no background.
Root cause: Tailwind 3's default opacity scale has no 8 or 12 step, so the classes produced no CSS.
Fix applied: Added `opacity: { 8, 12 }` to `tailwind.config.ts`. Status: Fixed. Verified by: review CSS compile, visual check.

## BUG-UI-08
Date found: 2026-12-10 | Found in: landing review | Severity: Medium
Description: The landing copy promised a one-key view switch and "overdue follow-ups pulled to the top", and the test claim was overstated.
Fix applied: The copy now matches the product: one click, follow-ups flagged, about 140 checks, which CI now runs. Status: Fixed.

## BUG-UI-09
Date found: 2026-12-10 | Found in: landing review | Severity: Low
Description: The "Interviewing" tag spilled out of its card at 320px.
Fix applied: Cards get `min-w-0 overflow-hidden`, and the tag is truncated. Status: Fixed.

## BUG-DP-01
Date found: 2026-12-10 | Found in: local-data review | Severity: High
Description: The banner's "Reset demo data" deleted everything in one click.
Fix applied: The banner now links to Settings, where Reset asks for confirmation. Status: Fixed. Verified by: TC-DP-003.

## BUG-DP-02
Date found: 2026-12-10 | Found in: local-data review | Severity: High
Description: If a user signed out while their account data was still loading, the late response could land in demo state and be saved to browser storage.
Fix applied: Every module hook ignores a load that finishes after the user changed (`cancelled` flag). Status: Fixed (code review; no live Supabase test).

## BUG-DP-03
Date found: 2026-12-10 | Found in: local-data review | Severity: Medium
Description: A restored backup with malformed rows (for example a prompt without `tags`) could crash a page on every load. A restore could also be partly applied.
Fix applied: Rules per module in `cleanRow`. Restore checks every list before writing and rolls back if storage is full. Status: Fixed. Verified by: TC-DP-U06..U09, TC-DP-005.

## BUG-DP-04
Date found: 2026-12-10 | Found in: local-data review | Severity: Medium
Description: The CI failure report would have been empty, and Pages deployed even when CI failed.
Fix applied: Reporter `line,html`, with test results uploaded. Deploys are triggered by `workflow_run` after CI passes on main. Status: Fixed (not yet run on GitHub).

## BUG-DP-05
Date found: 2026-12-10 | Found in: local-data review | Severity: Low
Description: Screen readers met a duplicate hidden file input. Errors used a polite status.
Fix applied: The input is `hidden` and `aria-hidden`. Errors use `role="alert"`. Status: Fixed.

---

## BUG-FX-01
Date found: 2026-12-10 | Found in: workspace review | Severity: Medium
Description: Picking a template removed the picker while it had focus, so keyboard focus fell to the top of the page.
Fix applied: Focus moves to the editor (or the title if the editor is still loading). Status: Fixed.

## BUG-FX-02
Date found: 2026-12-10 | Found in: workspace review | Severity: Medium
Description: The template picker vanished about 500 ms after the first keystroke, pulling the text up under the cursor; a template clicked in that window could overwrite fresh typing.
Fix applied: The editor reports its first edit and the picker hides at once. Status: Fixed.

## BUG-FX-03
Date found: 2026-12-10 | Found in: workspace review | Severity: Low
Description: With storage blocked, the sidebar checkboxes snapped back and did nothing.
Fix applied: An in-memory copy keeps the choice until reload. Status: Fixed.

## BUG-FX-04
Date found: 2026-12-10 | Found in: workspace review | Severity: Low
Description: On phones the six template cards pushed the editor below the fold. Search still said "pages" although it now runs commands.
Fix applied: Phones get the compact chip row; search and result labels reworded. Status: Fixed.

---

## BUG-TD-01
Date found: 2026-12-10 | Found in: Today review | Severity: Medium
Description: With Today left open past midnight, typing went into yesterday's note and created a duplicate row.
Fix applied: The page re-reads the date every minute and when the tab returns; the note hook loads the new day's note. Status: Fixed.

## BUG-TD-02
Date found: 2026-12-10 | Found in: Today review | Severity: Medium
Description: Quick-add cleared the field before saving, so a failed save lost the task without a message.
Fix applied: `addTask` returns whether it saved; the text stays on failure and an alert shows the error. Status: Fixed.

## BUG-TD-03
Date found: 2026-12-10 | Found in: Today review | Severity: Medium
Description: With Supabase configured but nobody signed in, marking a task done, deleting a task or unchecking a habit tried the database and failed.
Fix applied: Those paths use the same local-mode guard as adding. Status: Fixed.

## BUG-TD-04
Date found: 2026-12-10 | Found in: Today review | Severity: Low
Description: Signed-in users were told the note was "saved", though it never syncs. Daily notes in a backup were not type-checked.
Fix applied: Signed-in copy says "Saved in this browser only"; a `today-notes` rule checks the date id and text fields (TC-DP-U10). Status: Fixed.

## BUG-TD-05
Date found: 2026-12-10 | Found in: Today review | Severity: Low
Description: The quick-add field showed no keyboard focus, and the done button was an 18px target.
Fix applied: A focus ring on the field's row, an Add button, and a 24px button target. Status: Fixed.

---

## BUG-IX-01
Date found: 2026-12-10
Found in: Phase 30 (interactivity) | TC-IX-002
Severity: Medium
Description: The "Done" toast on Today and Tasks read "Done: " with no task name.
Root cause: A scripted edit let the shell treat the template's `${...}` as its own variable and drop it.
Fix applied: Restored the task title in both messages; later edits with `${...}` use the editor tool, not shell scripts.
Date fixed: 2026-12-10
Verified by: TC-IX-002 (asserts "Done: Refactor Budget page filters")
Status: Fixed

## BUG-IX-02
Date found: 2026-12-10
Found in: Phase 30 (interactivity) | TC-IX-004
Severity: Medium
Description: Dragging a board card by its title did nothing in Chromium.
Root cause: The title is a button; dragging from a button inside a draggable item does not start a drag in every browser.
Fix applied: Added a visible grip on each card (`data-drag-handle`) as the reliable place to grab. The dragged card id is kept in a ref, because the first dragover arrives before the state set in dragstart re-renders.
Date fixed: 2026-12-10
Verified by: TC-IX-004, 3 repeated runs
Status: Fixed

## BUG-IX-03
Date found: 2026-12-10
Found in: Phase 30 (landing review in the browser)
Severity: Medium
Description: The landing page ("Private by default", "one login") and the help chatbot still said data "sits behind login", which is false since the app became frontend only.
Root cause: Copy written for the Supabase version was not updated when auth was removed.
Fix applied: Rewrote both benefits and the chatbot answer to say data stays in the browser with no account.
Date fixed: 2026-12-10
Verified by: grep of `src` for "login" and "behind login" (only the /login redirect route remains); manual check
Status: Fixed

## BUG-IX-04 (test side)
Date found: 2026-12-10
Found in: Phase 30 | TC-IX-004
Severity: Low
Description: The drag test moved the card below the intended one ("Set up Playwright tests" instead of "Refactor Budget page filters").
Root cause: Playwright pressed the mouse at the grip's centre after the page had shifted; the app itself moved the right card for the card it received.
Fix applied: The test scrolls the grip into view and grabs near its top.
Date fixed: 2026-12-10
Verified by: TC-IX-004 passing 3 of 3 runs; full suite
Status: Fixed

## BUG-IX-05
Date found: 2026-12-10
Found in: Phase 30 independent review (finding 1) | TC-IX-008
Severity: High
Description: Undo on a toast did nothing if the user had moved to another page first.
Root cause: Each page held its own copy of a list; the Undo closure updated the copy of a page that had closed.
Fix applied: `useLocalCollection` now keeps one shared store per list (`useSyncExternalStore`), and re-reads a list when another tab changes it.
Date fixed: 2026-12-10
Verified by: TC-IX-008 (fails on the old hook, passes on the new one); full suite
Status: Fixed

## BUG-IX-06
Date found: 2026-12-10
Found in: Phase 30 independent review (finding 2)
Severity: High
Description: A backup did not include Weekly Review answers, and Reset did not clear them, although Settings says a backup moves your work to another browser.
Root cause: The three answers are saved under their own keys, outside the backed-up lists.
Fix applied: `TEXT_KEYS` in `demoStore.ts` are exported, restored (older backups without them still restore) and cleared with the lists.
Date fixed: 2026-12-10
Verified by: Unit tests (124 passing), code reading
Status: Fixed

## BUG-IX-07
Date found: 2026-12-10
Found in: Phase 30 independent review (finding 3)
Severity: Medium
Description: Home's weekly focus card always showed its placeholder.
Root cause: The hook read a key nothing wrote after Supabase was removed.
Fix applied: It reads Weekly Review's "next week's focus".
Date fixed: 2026-12-10
Verified by: Code reading; full suite
Status: Fixed

## BUG-IX-08
Date found: 2026-12-10
Found in: Phase 30 independent review (finding 4)
Severity: Medium
Description: The landing module accordion cut off names, and tablets without hover could never see the summaries.
Root cause: The accordion was keyed to screen width only.
Fix applied: New Tailwind screen `hlg` (1024px and a fine pointer with hover). Other devices get a three-column list with every summary visible. Names truncate.
Date fixed: 2026-12-10
Verified by: TC-IX-006; full suite
Status: Fixed

## BUG-IX-09
Date found: 2026-12-10
Found in: Phase 30 independent review (finding 7)
Severity: Low
Description: Undoing an older page delete after its parent was deleted left the page hidden.
Root cause: `restorePages` did not check that the parent still existed.
Fix applied: Pages whose parent is gone are restored at the top level.
Date fixed: 2026-12-10
Verified by: Code reading
Status: Fixed

## BUG-LIB-01 to BUG-LIB-09, BUG-TH-01 to BUG-TH-03 (Library, themes)

Found by the independent review of feat/library and the colour themes.

| ID | Severity | Problem | Fix | Test |
|---|---|---|---|---|
| BUG-LIB-01 | High | A heading or `>` quote line dropped any plain address on it | A line is a heading only with no address; `>` is stripped, never a heading | TC-LIB-010 |
| BUG-LIB-02 | High | Addresses with parentheses (Wikipedia) were cut short | One level of balanced parentheses allowed | TC-LIB-011 |
| BUG-LIB-03 | Medium | `<address with space>` saved a cut address | Angle form captured whole, spaces encoded | TC-LIB-011 |
| BUG-LIB-04 | Medium | Very long lines froze the page for seconds | Lines over 4,000 characters skipped; parsing deferred behind typing | TC-LIB-013 |
| BUG-LIB-05 | Low | Titles with [brackets] were lost | One level of nested brackets allowed | TC-LIB-012 |
| BUG-LIB-06 | Low | The form turned `mailto:` into an odd https address | https:// added only when no scheme was typed | TC-LIB-E01 |
| BUG-LIB-07 | Low | Over-limit links counted as duplicates | Limit checked before the duplicate set | TC-LIB-014 |
| BUG-LIB-08 | Low | Middle-click did not mark a link visited | `onAuxClick` also marks it | Manual |
| BUG-LIB-09 | Low | Grouping copied arrays per row (slow on big libraries) | Push into one array | Existing e2e |
| BUG-TH-01 | Low | Some text colours fell under AA on the mist highlight (also in the original Sage) | Mist colours adjusted; mist added to contrast tests | TC-UI-004..006 |
| BUG-TH-02 | Low | Blocked storage or a missing tag forced light mode at first paint | Each step guarded separately | Code review |
| BUG-TH-03 | Low | Theme changes did not reach other open tabs | Listens for storage events | TC-UI-013 |

## BUG-LC-01 to BUG-LC-07 (Food, Music, Watch & Read)

Found by the independent review of feat/collections.

| ID | Severity | Problem | Fix | Test |
|---|---|---|---|---|
| BUG-LC-01 | Medium | Undo restored a saved copy, so undoing an older "+1 episode" or "Log meal" after newer ones rewound progress or meal counts out of order | `update` now accepts a function of the latest row; Undo only reverses its own step while the row still shows that step (food: otherwise takes just that meal off) | TC-SH-E04 |
| BUG-LC-02 | Medium | R3 said "haven't had it in 2 weeks" when an unrated dish of that cuisine was had recently | The two-week check covers every entry of the cuisine | TC-FD-010 |
| BUG-LC-03 | Low | "Since" dates showed the UTC day, one day off east of UTC | `shortDate` shows timestamps on the local day | TC-FD-011 |
| BUG-LC-04 | Low | Inactive tabs pointed `aria-controls` at panels that are not rendered; panels had both `aria-label` and `aria-labelledby` | `aria-controls` only on the active tab; panels named by their tab | Existing tab e2e |
| BUG-LC-05 | Low | A total of 0 let progress pass the total and re-finish on every click | 0 is stored as unknown in the form and on restore | Typecheck + manual |
| BUG-LC-06 | Low | Restore did not cap progress at the total | Restore lowers progress to the total | demoStore rule |
| BUG-LC-07 | Low | Removing a logged meal left its dish's count and last-had date unchanged | Removal takes the meal off the dish; Undo puts both back | TC-FD-E03 |

Spec mismatches fixed in food-tracker_v0.1.1 and music-and-watch-read_v0.1.1 (test file name, rating wording, S4 now includes On hold).

## BUG-IM-01 to BUG-IM-08, BUG-QC-01 to BUG-QC-03
Date found: 2026-12-10
Found in: Phase 31 independent review (separate agent) of the Markdown import and quick capture
Date fixed: 2026-12-10
Status: Fixed

| ID | Severity | Description | Root cause | Fix | Verified by |
|---|---|---|---|---|---|
| BUG-IM-01 | High | Links written inside code samples were rewritten to page links | The link pattern ran over the whole file | Fenced blocks and inline code are hidden before rewriting and put back after | TC-IM-010 |
| BUG-IM-02 | High | Two files whose names differ only by case got the same page id | Ids were keyed by lower-case path | Ids keyed by exact path; the case-free lookup marks collisions as ambiguous | TC-IM-011 |
| BUG-IM-03 | Medium | Storage check could pass, then the first edit of a large page failed to save | Estimate counted Markdown size only | Estimate adds 3× the Markdown for later editing | Code reading |
| BUG-IM-04 | Medium | Undo after Replace could leave the earlier import lost after reload | Undo used two separate saves | Undo is one `importPages(removed, rootId)` save; shows a message if it fails | TC-IM-E02 |
| BUG-IM-05 | Low | Reference links `[x]: a.md` were not rewritten or counted | Pattern covered inline links only | Reference definitions handled | TC-IM-012 |
| BUG-IM-06 | Low | Choosing an empty folder did nothing | Early return without a message | Shows "No files found in this folder." | Code reading |
| BUG-IM-07 | Low | One unreadable file failed the whole import; every file was read before the count limit applied | `Promise.all` without a per-file catch; read before counting | Per-file catch (listed as "Could not be read"); nothing read over the limit | Code reading |
| BUG-IM-08 | Low | Imported images would load from the web when a page was viewed | Image syntax became image blocks | Images become plain links | TC-IM-012 |
| BUG-QC-01 | Medium | Alt+C opened capture while typing (Option+C types ç on Mac) | No editable-target check | Ignored in inputs, text areas and the editor | Code reading |
| BUG-QC-02 | Medium | Enter confirming an IME candidate saved a half-typed capture | No composition check | `isComposing` check | Code reading |
| BUG-QC-03 | Low | Undoing the first note left an empty Inbox | Undo removed the note only | Undo removes the Inbox when the capture created it | Code reading |

Test-side: TC-QC-001 did not test Undo, as its name said; now it does (review finding 12).

## Test-side corrections (not product bugs)

| Test | Problem | Correction |
|---|---|---|
| TC-KV-004 | Expected an em dash in "Interview prep — BA questions"; demo data uses a hyphen since the de-theme pass. | Test text matches the data. |
| TC-UI-030, TC-UI-040 | Ran before the lazy page rendered, so Ctrl+K went unheard and width checks could pass falsely. | Tests wait for the page `h1` first. TC-UI-040 also covers `/dashboard/projects`. |
| TC-FX-002 | Looked for the template cards on mobile, where a compact row is shown instead. | Targets the visible template button in either layout. |
| `bats.spec.ts` | Bats feature retired with the redesign. | Spec removed with the feature (not weakened to pass). |

---

## Phase 39 — Accessibility pass (BUG-A11Y-02 to 13)

BUG-A11Y-02 to 07 were found by the automated audit (axe, WCAG 2.2 A/AA, 18 screens at 320, 390, 768 and 1280 px); 08 to 13 by an independent review agent before merge. Branch `feat/a11y-pass`.

| ID | Severity | Problem | Fix | Test |
|---|---|---|---|---|
| BUG-A11Y-02 | Medium | Board cards could be moved only by dragging or through the edit form (WCAG 2.5.7) | Handle opens a "Move to" list; keyboard, screen reader and single tap | TC-A11Y-E04 |
| BUG-A11Y-03 | Medium | Landing page scrolled 28 px sideways at 320 px: contact links could not shrink | Single-column grid with `min-w-0` | TC-A11Y-E01 |
| BUG-A11Y-04 | Low | Page tree expand buttons 20 x 24 px (WCAG 2.5.8) | 24 x 24 px | TC-A11Y-E01 |
| BUG-A11Y-05 | Low | Spoken names did not contain the visible words: Search, Food "Log it", landing logo, prompt preview (WCAG 2.5.3) | Names match visible text; prompt preview is a plain click area | TC-A11Y-E01 |
| BUG-A11Y-06 | Low | Rose tags 4.38:1 contrast (WCAG 1.4.3) | Rose deepened to #76525F | TC-A11Y-E01, palette tests |
| BUG-A11Y-07 | Low | No way to turn motion off inside LifeOS | Settings motion choice | TC-A11Y-E05 |
| BUG-A11Y-08 | High (test) | TC-A11Y-E05 ran with the device already asking for reduced motion, so it could not show the Settings choice working | Test runs with no device preference and checks motion on, off, on | TC-A11Y-E05 |
| BUG-A11Y-09 | Medium | Firefox does not start a drag from a `<button>` handle | Handle is a `div` with button role and keys | TC-IX-004 in Firefox (ALL_BROWSERS=1) |
| BUG-A11Y-10 | Medium | Move list item focus barely visible (WCAG 2.4.7) | Focus outline on items | Class review |
| BUG-A11Y-11 | Medium | Move list sat inside the draggable card; pressing an item could drag the card | List renders at the page root | TC-A11Y-E04 |
| BUG-A11Y-12 | Low | Tab from the list could send focus to the top of the page; list could float with its card scrolled away | Tab returns to the handle first; list closes when the card leaves the screen | TC-A11Y-E04 |
| BUG-A11Y-13 | Low | Under reduced motion, looping spinners jumped every frame | Animations run once under reduced motion | Class review |
| BUG-A11Y-14 | Medium | Second review: Space opened the Move list on key down, so the key-up could choose the first column at once; holding Enter could move the card; focus was lost if the list closed on scroll; selecting prompt text opened the prompt | Space acts on key up, repeats ignored, focus returns to the handle, selection does not open | TC-A11Y-E04 in four browsers |

---

## Phase 38 — Interface state fixes (BUG-STATES-01 to 09)

BUG-STATES-01 to 04 were found while building; 05 to 09 by an independent review agent before merge. Branch `feat/ui-states`.

| ID | Severity | Problem | Fix | Test |
|---|---|---|---|---|
| BUG-STATES-01 | Medium | Copy button showed "Copied!" when the browser blocked the clipboard, and recorded a use of the prompt | Shows "Couldn't copy" with how to copy by hand; records a use only on success | TC-STATES-E05 |
| BUG-STATES-02 | Medium | A crash or failed download in one page replaced the whole app, sidebar included | Page-level error boundary; full-screen page only when the workspace frame fails | TC-STATES-E03, E07 |
| BUG-STATES-03 | Low | New records could not be created where the browser withholds `crypto.randomUUID` (plain http on a local network address) | Fallback id | TC-STATES-003 |
| BUG-STATES-04 | Medium | On phones the new "added" message covered the bottom of the full-screen panel and the list behind it | Messages sit over the panel title while the full-screen panel is open | TC-JT-006 |
| BUG-STATES-05 | Medium | Undo on an "added" message deleted the record even after it had been edited, with no way back | Undo removes it only if unchanged; otherwise keeps it and says so | TC-STATES-E08 |
| BUG-STATES-06 | Medium | A page whose stylesheet failed to download showed "Something went wrong" with a Try again that could not work | Vite's stylesheet failure counts as a download failure | TC-STATES-001 |
| BUG-STATES-07 | Medium | "Back online" might not be read out, because its live region appeared already filled | Live region always present | Code review; not automated |
| BUG-STATES-08 | Medium | Link and collection item forms left focus on Save after a refused save | Focus moves to the field with the error | Code review; same helper as TC-STATES-E06 |
| BUG-STATES-09 | Low | Copy failure name did not start with its visible words (WCAG 2.5.3); focus fell to the page after the fallback; full storage was reported as blocked; no full-screen fallback page for workspace failures | Name starts "Couldn't copy"; focus returns; separate storage-full notice; error page on home and dashboard routes | TC-STATES-E05, TC-STATES-002 |
| BUG-STATES-10 | Medium | Second review: Undo on quick capture and on a Library import still deleted records edited since; note Undo deleted the whole Inbox page, including pages added to it later | Same guard as BUG-STATES-05; Undo removes only the captured page | Existing quick capture and Library tests; code review |
| BUG-STATES-11 | Medium | Second review: on phones, stacked or long messages ran past the panel header into the form | Over a full-screen panel only the newest message shows, on one line | TC-JT-006; class review |
| BUG-STATES-12 | Low | Second review: "Kept" message ran the title into the sentence | `Kept "name" because it changed after you added it` | TC-STATES-E08 |

Also not fixed (second review, low): copying a prompt counts as a change, so Undo then keeps it (safe, conservative); on phones the message's Undo is reachable by touch only while the full-screen panel is open.

Not fixed: a failure in the pathless root layout still shows the router's default page (see QA log Phase 38).

---

## Phase 37 — List view review fixes (BUG-VIEWS-01 to 10)

Found by an independent review agent before merge, except BUG-VIEWS-10 (found by the full test run). Branch `feat/list-view`.

| ID | Severity | Problem | Fix | Test |
|---|---|---|---|---|
| BUG-VIEWS-01 | Medium | Board hides the status filter but it was still saved and compared, so a saved board view stopped matching and later filtered Table by surprise | Board ignores hidden filters when saving and matching (`appliedFilters`) | TC-VIEWS-008, TC-VIEWS-E05 |
| BUG-VIEWS-02 | Medium | Undo of a deleted view could create a duplicate name, pass the 12-view limit, restore in the wrong order, or do nothing after leaving the page | Undo works from storage, keeps its neighbours, and says when it cannot restore | TC-VIEWS-009, 010 |
| BUG-VIEWS-03 | Medium | Focus dropped to the page after Save, Cancel, Escape or Delete (WCAG 2.4.3) | Focus returns to "Save view" or the next saved view | TC-VIEWS-E05 |
| BUG-VIEWS-04 | Medium | "Clear filters" only showed when nothing matched | Also shown beside the saved views while any filter is in use | TC-VIEWS-E05 |
| BUG-VIEWS-05 | Low | Two tabs overwrote each other's saved views | Follows storage changes from other tabs | Manual reasoning; not automated |
| BUG-VIEWS-06 | Low | Long view names overflowed at 320 px | Name truncates with a tooltip | Class review |
| BUG-VIEWS-07 | Low | The same refused name was not announced again; saving failed without `crypto.randomUUID`; duplicate stored ids | Alert re-mounts per attempt; fallback id; duplicate ids dropped | TC-VIEWS-011 |
| BUG-VIEWS-08 | Low | Phone title truncation classes conflicted from 640 px | `sm:line-clamp-none sm:truncate` | Class review |
| BUG-VIEWS-09 | Low | Two "Clear filters" buttons when nothing matched | Toolbar one shows only when there are matches | TC-VIEWS-E01 |
| BUG-VIEWS-10 | Low (test) | TC-IX-004 drag test grabbed the wrong card after the page grew | Test presses, moves, then drops, as a person does; checks unchanged | TC-IX-004 |

Not fixed: due-today tasks use the overdue colour (existing); groups refresh on next render after midnight; `useViewMode` hook kept for its type.

---

## Phase 36 — Side panel review fixes (BUG-PANEL-01 to 08)

Found by an independent review agent before merge. Branch `feat/side-panel`.

| ID | Severity | Problem | Fix | Test |
|---|---|---|---|---|
| BUG-PANEL-01 | Medium | Calendar: changing week, month or view closed an open panel | Calendar keeps other address parameters | TC-PANEL-E05 |
| BUG-PANEL-02 | Medium | Calendar could open a task panel and a job panel on top of each other | One `open` value, `task:` or `job:` | TC-PANEL-E05 |
| BUG-PANEL-03 | Medium | Phones: full-screen panel let Tab reach hidden page controls; at 768–1023 px the panel covered most of the page (WCAG 2.4.11) | Below 1024 px the panel is modal with focus kept inside; from 1024 px the page makes room | TC-PANEL-E05, E06 |
| BUG-PANEL-04 | Low | Tasks `?new=1` wiped every other address parameter | Removes only `new` | Covered by existing Ctrl+K tests |
| BUG-PANEL-05 | Low | Unsaved typing was lost when the stored record changed elsewhere | Form starts from a held copy (`useFrozenRow`) | TC-PANEL-E02 (form shows restored value after Undo) |
| BUG-PANEL-06 | Low | After switching records, closing returned focus to the first record | Opener re-captured on switch | TC-PANEL-E02 |
| BUG-PANEL-07 | Low | Close left a duplicate history entry; switching added entries | Switch replaces the entry; Close goes back when opened in the app | TC-PANEL-E02 |
| BUG-PANEL-08 | Low | Tests: phone layout untested; stale-Undo check could pass when broken | Phone test added; stale Undo now checks the list | TC-PANEL-E02, E06 |

Not fixed: unused "Edit" branches in the pop-up forms of Tasks, Job Tracker and Projects (cleanup only).

---

## Phase 35 — Calendar review fixes (BUG-CAL-01 to 09)

Found by an independent review agent before merge. Branch `feat/week-planner`.

| ID | Severity | Problem | Fix | Test |
|---|---|---|---|---|
| BUG-CAL-01 | Medium | TC-WK-E04 would fail on 28–31 Dec: next month's grid still shows this week | Checks that Today is offered instead | TC-WK-E04 |
| BUG-CAL-02 | Medium | The month counting rule lived in the page and was untested | Moved to `calendarRange()` | TC-WK-013 |
| BUG-CAL-03 | Medium | Quick-add Undo deleted a task even after it was ticked or edited | Undo only while the task is unchanged | TC-WK-E06 |
| BUG-CAL-04 | Medium | Focus fell to the page top after opening a day or pressing Today (WCAG 2.4.3) | Focus moves to the view | TC-WK-E04 |
| BUG-CAL-05 | Low | A task on a padding day showed in the grid and under Overdue | Overdue starts before the first day on screen | Rule covered by TC-WK-007 and TC-WK-012; no dedicated test |
| BUG-CAL-06 | Low | Month steps reset to the 1st, so switching to week lost your place | Steps keep the day, clamped to short months | TC-WK-010 |
| BUG-CAL-07 | Low | 16 px checkboxes and 22 px habit buttons (WCAG 2.2, 2.5.8) | Whole task row is the label; 24 px minimum | Existing browser tests still pass |
| BUG-CAL-08 | Low | Phone month marks differed by colour only (WCAG 1.4.1) | Different shapes plus a legend | Not yet checked visually |
| BUG-CAL-09 | Low | Daylight-saving test ran only in the machine's own zone | Test sets Europe/London and checks it took effect | TC-WK-014 |

Not fixed: month cells at 768 px show only a few characters of each name (the layout does not break). Logged as a known limit in the spec.

---

## Severity Definitions

| Severity | Meaning |
|---|---|
| Critical | App crashes, data loss, security issue, or core flow completely broken |
| High | Feature is broken and there is no workaround |
| Medium | Feature is degraded but a workaround exists |
| Low | Minor visual or UX issue with no functional impact |

---

## LIFE-RESUME-001 — Return to your place

| ID | Severity | Problem | Fix | Verified by |
|---|---|---|---|---|
| BUG-RESUME-01 | Medium | Review: React Router 7 restores scroll on every navigation, so a link to a page visited before reopened it part-way down. The test only used a page not visited before, so it passed. | Own scroll rules in ScrollMemory; React Router scroll restoration removed; test now revisits a page. | TC-RESUME-E04 |
| BUG-RESUME-02 | Medium | While a page change was in progress the browser clamped the scroll, and that value was saved over the position to restore. | Recording pauses from a page change until the restore is done. | TC-RESUME-E03, E04 under load |
| BUG-RESUME-03 | Medium | The site uses smooth scrolling, so restores animated and part-way positions were saved; tests also read positions mid-animation. Found by logging scroll position over time after Back. | Restores are instant jumps; tests scroll instantly. | 64 of 64 runs with 8 workers |
| BUG-RESUME-04 | Low | Settings text said positions are "always" kept; a comment sat above the wrong section; an unused test export. | Wording, comment and export fixed. | Review |
| BUG-RESUME-05 | Medium | Second review: React's development double-run cut the restore after a reload to one jump, so tests checked less than users get; E05 faked the address change and could not fail; the browser's scroll setting stayed manual after leaving the workspace. | A repeated move redoes an interrupted restore; E05 opens and closes a real record; E06 tests a reload; setting restored on leaving. | TC-RESUME-E05, E06; 60 of 60 under load |

## LIFE-DENSITY-001 — Layout density

| ID | Severity | Problem | Fix | Verified by |
|---|---|---|---|---|
| BUG-DENSITY-01 | Medium | Found in a manual check, then confirmed by review: the early script matched any address containing /dashboard, and a mistyped workspace address leads to the public not-found page, so density applied there. | Exact, case-insensitive workspace path check; the not-found page clears density. | TC-DENSITY-E02 |
| BUG-DENSITY-02 | Medium | Review: no test covered applying the choice before the app starts; the reload check also passed from the app's own effect. One check used an address that could never match. | E04 blocks the app from loading; E02 uses a mistyped workspace address. | TC-DENSITY-E02, E04 |
| BUG-DENSITY-03 | Low | Review: the spec said all spacing scales; some sizes are fixed in pixels. | Spec wording corrected (FR-DENSITY-02). | Review |

## LIFE-SPLIT-001 — Split view

| ID | Severity | Problem | Fix | Verified by |
|---|---|---|---|---|
| BUG-SPLIT-01 | Low | Found while building: opening or closing the pane removed the focused control, so keyboard focus fell to the top of the page. | Focus moves to the page list on open and back to Open beside on close. | TC-SPLIT-E01 |
| BUG-SPLIT-02 | Medium | Review: at 1024 px the page being written was about 366 px wide beside the pane. | Side by side from 1280 px; the pane sits under the page below that. | Review; TC-SPLIT-E01 at 1440 px |
| BUG-SPLIT-03 | Low | Review: focus on close could be lost on phones (button hidden) or race the re-render; the page itself in the address said "no longer exists"; links in the pane replaced the page being written; no test proved the read page is unchanged. | Focus effect with title fallback; correct message; links open in the pane; data-safety test. | TC-SPLIT-E04, E05 |

## LIFE-HOME-001 — Customizable Home

| ID | Severity | Problem | Fix | Verified by |
|---|---|---|---|---|
| BUG-HOME-01 | Low | Found while building: a unit test expectation could never fail; the first browser test read the page before it rendered. | Exact expected order; wait for Home. | TC-HOME-002, E01 |
| BUG-HOME-02 | Medium | Review: Reset removed the focused button, leaving focus nowhere; the same move twice was announced once. | Focus moves to Done; messages include position or count. | TC-HOME-E02, E05 |
| BUG-HOME-03 | Low | Review: a narrow block could sit alone in a half-empty row; blocked storage announced changes that did not happen; the toggle had a changing label and aria-pressed; edit-mode wording; 32 px buttons; spacing changed. | Lone narrow block fills the row; in-memory fallback; aria-pressed removed; wording; 36 px; original spacing. | TC-HOME-E05; review |

## LIFE-LANDING-001 — Landing page update

| ID | Severity | Problem | Fix | Verified by |
|---|---|---|---|---|
| BUG-LAND-01 | Medium | Review: on the demo board, changing a status moved the card and dropped keyboard focus to the page. | Focus returns to the moved card's status control. | TC-LAND-E05 |
| BUG-LAND-02 | Medium | Review: the case study said nothing leaves the device, but the optional AI helper sends prompts when a key is set; it also named tools not in the research notes. | Wording states the optional helper and that it is off on the public site; names only Notion and Obsidian. | Review |
| BUG-LAND-03 | Low | Review: chatbot still offered "the services on offer"; unused `hlg` screen; a test that could pass with hidden summaries; column regions added landmarks; 1.1:1 select border; no spec. | Wording; `hlg` removed; visibility and opacity checks; labelled groups; muted border; LIFE-LANDING-001 spec. | TC-LAND-E01, E03; review |
| BUG-LAND-04 | Low | Found in the full run: TC-WK-E02 (calendar, mobile profile) failed once under load and passed alone. Not related to this change. | None yet; watch for repeats. | Rerun |

## CI and navigation (2026-12-11)

| ID | Severity | Problem | Fix | Verified by |
|---|---|---|---|---|
| BUG-CI-01 | High | The CI browser-test job failed at "Install Playwright browser" on every run since it was added on 2026-12-10. Deploys run only after CI passes, so nothing pushed since then reached the live site. | The job runs in Microsoft's Playwright image (v1.60.0, matching the lock file), which has the browser installed. | CI run on fix/ci-e2e: success |
| BUG-NAV-01 | Medium | Moving to another module while its code was still downloading showed no loading message: the router's transition kept the old page on screen (LIFE-STATES-001 FR not met on slow connections). | Suspense boundary keyed by module, so a new module shows "Loading page". | TC-STATES-E09 on a fresh server |
| BUG-PG-01 | High | After "Add a sub-page" (or any new page), the previous page stayed on screen for a moment; a title typed quickly renamed the previous page. | New-page navigations use flushSync, so the new page renders at once. Applied to all five create-and-open paths. | TC-PG-E09, 10 of 10 runs on a fresh server |
| BUG-TEST-01 | Low | Three tests read the screen before it settled (calendar title, closing panel, axe during animations) and one allowed too little time for a cold first load. They passed only on a warmed-up local server. | Wait for the settled state; 15 s first-load allowance in the accessibility sweep. No assertion removed. | Full suite on a fresh server: 348 passed, 0 retries |
| BUG-TEST-02 | Medium | Review: `reducedMotion: 'reduce'` sat at the top level of the Playwright `use` block, which is not a Playwright option, so it was silently ignored; every test ran with motion on, and one test's opt-out was ignored the same way. | Moved to `contextOptions` in the config and in TC-A11Y-E05. Confirmed in the browser: reduced motion now applies and no animations run. | Full suite: 348 passed |
| BUG-CI-02 | Low | Review: Chromium in Docker without `--ipc=host` can crash on the small default shared memory; the image version could drift from a loosely pinned `@playwright/test`. | `--ipc=host`; `@playwright/test` pinned to 1.60.0. | CI run |

## Changelog

| Version | Date | Change |
|---|---|---|
| v0.28.0 | 2027-01-02 | Phase 55: BUG-LINK-01 to 03. |
| v0.27.0 | 2027-01-01 | Phase 53: BUG-SAVE-14, BUG-A11Y-15 to 18, BUG-PRIV-01. |
| v0.26.0 | 2027-01-01 | Phase 52: BUG-BACKUP-01. |
| v0.25.0 | 2026-12-31 | Phase 50. |
| v0.24.0 | 2026-12-28 | Phase 49: BUG-AUD-01 and BUG-AUD-02. |
| v0.23.0 | 2026-12-28 | Phase 48: BUG-GOAL-01 to 07, BUG-TEST-03. |
| v0.22.0 | 2026-12-11 | Added BUG-CI-01, BUG-CI-02, BUG-NAV-01, BUG-PG-01, BUG-TEST-01, BUG-TEST-02. |
| v0.21.0 | 2026-12-11 | Added BUG-LAND-01..04. |
| v0.20.0 | 2026-12-11 | Added BUG-HOME-01..03. |
| v0.19.0 | 2026-12-11 | Added BUG-SPLIT-01..03. |
| v0.18.0 | 2026-12-11 | Added BUG-DENSITY-01..03. |
| v0.17.0 | 2026-12-11 | Added BUG-RESUME-01..04. |
| v0.16.0 | 2026-12-11 | Added BUG-A11Y-02..13 from the accessibility pass and its review. |
| v0.15.0 | 2026-12-11 | Added BUG-STATES-01..09 from interface states and the independent review. |
| v0.14.0 | 2026-12-11 | Phase 37: list view review fixes BUG-VIEWS-01 to 10, and the drag test fix. |
| v0.13.0 | 2026-12-10 | Phase 36: side panel review fixes BUG-PANEL-01 to 08. |
| v0.12.0 | 2026-12-10 | Phase 35: calendar review fixes BUG-CAL-01 to 09. |
| v0.11.0 | 2026-12-10 | Added BUG-LIB-01..09 and BUG-TH-01..03 from the Phase 33 independent review. |
| v0.10.0 | 2026-12-10 | Added BUG-LC-01..07 from the Phase 32 independent review. |
| v0.9.0 | 2026-12-10 | Added BUG-IM-01..08 and BUG-QC-01..03 from the Phase 31 independent review. |
| v0.8.0 | 2026-12-10 | Added BUG-IX-01..09 from undo toasts, board drag and drop, the frontend-only copy check and the independent review. |
| v0.7.0 | 2026-12-10 | Added BUG-FX-01..04 (workspace review), BUG-TD-01..05 (Today review) and the TC-FX-002 test-side correction. |
| v0.6.0 | 2026-12-10 | Added BUG-UI-07..09 (landing review) and BUG-DP-01..05 (local data review). |
| v0.5.0 | 2026-12-10 | Added BUG-PG-01 to BUG-PG-06 from slice 2 (nested pages and block editor), including the independent review findings. |
| v0.4.0 | 2026-12-10 | Added BUG-UI-01 to BUG-UI-06 (05–06 from the independent review) and test-side corrections from the Notion-style workspace UI work. |
| v0.3.0 | 2026-06-12 | Reconciled cumulative log after parallel-branch version collision — now holds both BUG-A11Y-01 (from main) and BUG-23C-01 (cleared-fields). |
| v0.2.0 | 2026-06-11 | Created on two branches independently: main's = BUG-A11Y-01; cleared-fields' = BUG-23C-01. Superseded by v0.3.0. |
| v0.1.0 | 2026-06-03 | Bug fix log created — awaiting first bug |
