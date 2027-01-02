# QA Execution Log — LifeOS Portfolio Dashboard

**Version:** v0.57.0
**Date:** 2027-01-02
**Author:** Rory (logged by Claude)
**Status:** Active
**Supersedes:** qa-execution-log_v0.56.0.md (in `docs/archive/qa/`)

> Newest phase first. Each phase lists its gates, new tests and what was not verified.

---

## Phase 57 — Version 0.1.1 is prepared

**Branch:** chore/release-0.1.1. The code of the app is the same.

| Change | Why |
|---|---|
| Ten old pictures in `scripts/screenshots` deleted, and the folder is left out of Git from now on | They showed the look of June 2026, and one showed an old email address. The owner agreed. Earlier versions in Git still hold them |
| New picture for shared links, 1200 by 630, with its size and a description | The old one showed the look of June 2026. The new one shows the task board with example tasks |
| Version number 0.1.1 | Meant to be the first version that is approved before it is published |

| Gate | Result |
|---|---|
| TypeScript and ESLint | 0 errors, 0 warnings |
| Rule tests | 734 passed, 0 failed |
| Build | Works, and holds the new picture |

Not checked on this computer: the whole browser suite. GitHub runs it when the branch is pushed. How other websites show the new picture can be seen only after publishing.

---

## Phase 56 — Two promises without a browser test

**Branch:** chore/release-0.1.1. Only tests changed. The app is the same. Found while the first release was prepared.

| Gate | Result |
|---|---|
| TypeScript and ESLint | 0 errors, 0 warnings |
| Rule tests | 734 passed, 0 failed |
| TC-WK-E07, a follow-up and a meal in the calendar by day, week and month | Passed on computer and phone. Failed when the meals were taken out of the calendar on purpose |
| TC-GOAL-E13, a goal with a linked project | Passed on computer and phone. Failed when finished projects were not counted on purpose |
| All calendar and goal tests, Firefox and Safari's engine | 40 passed, 0 failed |

Not checked on this computer: the whole browser suite. GitHub runs it when the branch is pushed.

---

## Phase 55 — Only web addresses become links

**Branch:** fix/only-web-links. Found in a check of twenty known ways into an app.

| Gate | Result |
|---|---|
| TypeScript and ESLint | 0 errors, 0 warnings |
| Rule tests | 734 passed, 0 failed |
| New browser tests TC-LINK-E01 to E04, computer and phone | 8 passed. All four failed on the old code |
| Whole browser suite, computer and phone | 528 passed, 0 failed, 34 skipped |
| Review by someone who did not write it | Fit to merge. Three small findings are repaired, and one is an open decision (see the bug fix log) |

Not checked: Firefox and Safari's engine. GitHub runs them at each push.

---

## Phase 54 — Two unsteady tests on GitHub

**Branch:** fix/three-promises. Only tests changed. The app is the same.

On GitHub's Linux machines, 533 browser tests passed in Firefox and Safari's engine, 1 failed and 1 passed only at the third try. The changes of Phase 53 were therefore not merged.

| Test | Cause | Correction |
|---|---|---|
| TC-IX-004, dragging a card, Safari's engine | The engine allows a drop only at the next movement after the pointer enters a column. The test let go without moving again. Ten kinds of drag were compared in the same Linux setup | The pointer moves a little over the column first, as a hand does |
| TC-DP-004, start blank and restore | The test opened the next page while the app was still loading itself again | It waits until the page has loaded. TC-DP-003 and TC-BACKUP-E01 had the same weakness and now wait too |

| Gate | Result |
|---|---|
| ESLint on the changed tests | 0 errors, 0 warnings |
| The four tests, 6 times each, Safari's engine on GitHub's Linux setup | 24 passed, 0 failed |
| The four tests, 5 times each, Chromium | 20 passed, 0 failed |

An earlier run of 40 on a busy computer was cut off by its time limit, with 2 failures: a page took longer than 5 seconds to open.

Review, by a separate agent that did not write the change: fit to merge, no check became weaker. Its two small proposals were applied after these runs: one more wait in TC-BACKUP-E01, and a check in TC-DP-004 that the page is drawn. They were tested again in Chromium, and GitHub tests them in all browsers.

Not verified: real Safari. The reviewer suggests that the app could also accept a card at the moment it enters a column. That is noted as a possible improvement. The type check does not include the browser tests.

---

## Phase 53 — Three promises that were only partly checked (LIFE-NFR-001, 002, 004)

**Branch:** fix/three-promises.

| Promise | What was missing | Result |
|---|---|---|
| Nothing you write is sent | Nobody had watched what the browser sends | Every request was read while a made-up word was typed on all 17 screens, in 10 dialogs, in a page, in the search and in the emoji menu. Nothing left. One exception: a picture, video or sound added by web address contacts its site |
| Accessibility of the main screens | The page editor, dialogs, menus and most dark screens were never scanned | 245 scans of pages, views and opened dialogs. Repairs: BUG-A11Y-15 to 18. A person with a screen reader is still needed: `docs/qa/screen-reader-check_v1.0.0.md` |
| Main browsers | Firefox and Safari's engine were run only on request, and not for recent features | All tests now run in both on GitHub for every push. Repairs: BUG-SAVE-14, BUG-A11Y-15 and 16 |

| Gate | Result |
|---|---|
| TypeScript, ESLint | 0 errors, 0 warnings |
| Unit (Vitest) | 734 passed |
| Build | Pass |
| E2E, all tests, desktop and phone in Chromium | 520 passed, 0 failed, 34 skipped by design |
| E2E, all tests, Firefox and Safari's engine | 533 passed, 2 skipped by design, 1 passed on the second try: TC-RESUME-E03 left the page before the browser had reported the scroll. The test was corrected. Its group was then repeated twice. First, 4 of 45 finished runs failed, and their cause was not kept. Then 47 of 48 passed, and in the other one Firefox itself crashed while opening a page, on a computer short of memory |

New tests: TC-PRIV-E01 to E03, TC-A11Y-E06 to E12, TC-SAVE-E41 and E42. TC-A11Y-E02 now scans every screen in the dark theme. Six were seen to fail before the repair they check: TC-PRIV-E03, TC-A11Y-E06 to E08, TC-SAVE-E41 and E42.

Review, by a separate agent that did not write the code: not ready at first. One repair took the cursor out of the page text when a folding arrow was clicked, and the privacy test did not wait long enough. Both were repaired before release. Second look: merge after three small corrections, which were made and tested but not reviewed again.

During an earlier full run on a busy computer, two tests failed once and then passed in 22 of 22 repeats: TC-RESUME-E06 in Firefox and TC-SAVE-E12 in Safari's engine.

Accepted faults of the editor library: it marks the text area as open or closed, Tab does not reach its list of blocks (the arrow keys do), and its emoji table counts from 0.

Not verified: a person with a screen reader; Safari on a real Mac or iPhone; dragging a card in Safari's engine, which the test tool cannot do on Windows; TC-STATES in the other browsers, because it needs the development server. Words in an open dialog that was not saved are still lost when a phone closes the tab.

---

## Phase 52 — Local day in backup file names (BUG-BACKUP-01)

**Branch:** fix/backup-file-date.

| Gate | Result |
|---|---|
| TypeScript, ESLint | 0 errors, 0 warnings |
| Unit (Vitest) | 734 passed |
| Build | Pass |
| E2E, backup and saved data, desktop and phone | 34 passed, 0 failed |

New tests: TC-BACKUP-E11 and E12, with the browser set to Manila time at four in the morning. Both failed before the fix, with the date of the day before.

Not run again for this small change: the other browser tests. GitHub runs all of them before publication.

---

## Phase 51 — Password for the backup file (LIFE-BACKUP-001)

**Branch:** feat/backup-password.

| Gate | Result |
|---|---|
| TypeScript, ESLint | 0 errors, 0 warnings |
| Unit (Vitest) | 734 passed |
| Build | Pass |
| E2E, all tests, desktop | 261 passed, 0 failed |
| E2E, all tests, phone | 229 passed, 0 failed, 32 skipped by design |

New tests: TC-BACKUP-U01 to U09 (unit) and TC-BACKUP-E01 to E10 (browser). All were seen to fail before the feature or the repair they check existed, except E05, which was seen to fail with its fault put back. No new dependency.

Reviews, by a separate agent that did not write the code:

1. Safe to merge after 3 medium findings: the password could be changed while the file was being locked, keyboard focus left the form, and a unit test came close to its time limit. Also 4 low. All repaired, except that a protected file cut short is refused one step late (known limit in the spec).
2. Safe to merge, 4 low: focus could still leave the form from the checkbox, spaced repeated words were accepted, the check was slow on very long text, and three tests depended on timing. All repaired. These last repairs were tested but not reviewed again.

After the last repairs, the backup tests were run three times on both sizes: 60 passed, 0 failed. The tests for backup, saved data, goals and accessibility were also run again after the last change to the app: 77 passed, 0 failed.

Speed, with the processor slowed 4 times to stand in for a phone: locking a 4 MB backup took 1.4 seconds and opening it 2.4 seconds.

Not verified: Firefox and WebKit; a real phone; a screen reader pass by a person; saving the password in a password manager.

---

## Phase 50 — Faults that lost work (LIFE-SAVE-001)

**Branch:** fix/lost-work.

| Gate | Result |
|---|---|
| TypeScript, ESLint | 0 errors, 0 warnings |
| Unit (Vitest) | 725 passed |
| Build | Pass |
| E2E, all tests, desktop | 250 passed, 1 failed: TC-PF-005 (skip link on the front page). It passed 12 of 12 when repeated on both sizes; the computer was running two suites and a review at the time |
| E2E, all tests, phone | 219 passed, 0 failed, 32 skipped by design |
| `npm audit`, packages used by the app | 0 vulnerabilities |

New tests: TC-SAVE-U01 to U12 (unit) and TC-SAVE-E01 to E40 (browser). Every browser test was seen to fail with its fault present.

New direct dependency: `prosemirror-transform` (MIT, free). The editor already installed it; its version did not change.

Reviews, each by a separate agent that did not write the code:

1. Not safe to merge: 2 high, 6 medium and 7 low findings. Repaired, except as listed under known limits in the spec.
2. Not safe to merge: 1 high (damaged tables), 3 medium and 5 low. Repaired. A sub-page restored after its parent was deleted still goes to the top level.
3. One medium to fix before merging, and 7 low. Repaired, except the Ctrl+Z limit in the spec.
4. Safe to merge, 4 low. Repaired, then checked again by the same reviewer: safe to merge, 1 low and 2 smaller notes. The low one and one note were repaired. These last two repairs were tested but not reviewed again.

After the last two repairs, every test file that uses pages, the weekly review or Undo was run again on both sizes: 331 passed, 0 failed.

**Release:** GitHub's checks passed on the branch (commit 3a8e7a7). The owner approved merging into `main` without a pull request, as a one-time exception to the working rules, because none could be opened.

Not verified: a screen reader pass by a person; Firefox and WebKit; storage that is really full (refusals were simulated).

---

## Phase 49 — Audit items: AI key code, two-tab edits, Node 24

**Branch:** fix/audit-items.

| Gate | Result |
|---|---|
| TypeScript, ESLint | 0 errors, 0 warnings |
| Unit (Vitest) | 713 passed |
| Build (GitHub Pages mode) | Pass; no AI addresses, AI key names or key-shaped strings in the output |
| E2E, all tests, desktop and mobile, in two halves | First half passed. Second half: 1 failed, TC-IM-E01 on mobile. The page still showed "Loading editor" after 5 seconds while the computer was at full load. The whole import file was then run twice on both profiles: 0 failed. No code was changed for it |
| Two-tab tests | Passed. TC-TABS-E01 to E03 fail when the old save code is put back |

New tests: TC-EDIT-001 to 003, TC-SEC-001 (unit) and TC-TABS-E01 to E04 (browser).

Review by a separate agent that did not write the code: no blockers, 3 low findings. Two were weak tests (TC-SEC-001 and TC-TABS-E04) and were tightened; that change was not reviewed again. The third is older behaviour, logged as AUD-07.

Not verified: a screen reader pass by a person; Firefox and WebKit.

---

## Phase 48 — Goals; shared Undo and restore fixes; audit

**Branch:** feat/goals.

| Gate | Result |
|---|---|
| TypeScript | 0 errors |
| ESLint | Pass, 0 warnings |
| Unit (Vitest) | 709 passed |
| Build (GitHub Pages mode) | Pass; no key-shaped strings in the output |
| E2E, all tests, desktop and mobile | Full run: 370 passed, 2 failed, 32 skipped by design. Both failures were TC-WK-E04 (desktop and mobile), a test fault (BUG-TEST-03). After the fix and the last Goals change, the calendar and goals files were run again: 35 passed, 1 skipped, 0 failed. The full suite runs again in CI before deploy |
| `npm audit` | 0 vulnerabilities (semver advisory in development tools cleared) |
| Live site before this release | Opened in a browser; Home loaded with no console errors |

New tests: TC-GOAL-001 to 012 (unit) and TC-GOAL-E01 to E12 (browser). Goals was added to the accessibility and overflow suites.

Reviews, each by a separate agent that did not write the code:

| Round | Result |
|---|---|
| First review | 0 blockers, 4 medium, 10 low. The 4 medium and 8 of the low findings were fixed. The lockfile change goes in its own commit. The landing page module list waits for the owner |
| Second review, of those fixes | 0 blockers, safe to merge; 3 medium, 4 low. 6 fixed; Undo resetting the form of the open record is kept as documented behaviour |
| Third review, of the second fixes | Safe to merge; 1 low finding (re-ticking a link counted as a change), fixed and tested in TC-GOAL-E12. That last fix was not reviewed again |

Not verified: a screen reader pass by a person; Firefox and WebKit.

## Phase 47 — CI browser tests fixed; navigation fixes

**Branch:** fix/ci-e2e.

| Gate | Result |
|---|---|
| TypeScript | 0 errors |
| ESLint | Pass, 0 warnings |
| Unit (Vitest) | 696 passed |
| E2E, normal local run | 348 passed, 0 failed, 30 skipped by design |
| E2E, fresh dev server in CI mode, no retries (matches CI) | 348 passed before the reduced-motion fix; after it, the accessibility file 25 passed |
| GitHub Actions CI on the branch | Passed (first green browser-test run since the job was added) |

Found: CI browser tests never ran (BUG-CI-01), so nothing deployed since 2026-12-10. Fixing it exposed a missing loading message (BUG-NAV-01), a parent page renamed by quick typing (BUG-PG-01), timing assumptions in four tests (BUG-TEST-01) and an ignored reduced-motion setting in the test config (BUG-TEST-02). A separate review agent checked the fixes.

Not verified: the live site after deploy (checked after merge, see the next phase).

## Phase 46 — Documentation organized; remaining work planned

**Branch:** chore/organize-docs.

| Check | Result |
|---|---|
| Superseded versions moved to `docs/archive/` (git mv, history kept, nothing deleted) | 160 files |
| Replaced documents archived (Supabase, database, Vercel, setup guide, completed prompts, phase roadmap, checkpoint, portfolio spec) | 11 files |
| Current documents | 61, one version each |
| Every index path exists; every current document is listed | Pass (scripted check) |
| Paths to `docs/` in code, tests, README and workflows | All resolve |
| Unmerged remote branch `docs/phase-25-meta-prompt` | Merged; its prompt archived |
| TypeScript | 0 errors |
| ESLint | Pass, 0 warnings |
| Unit (Vitest) | 696 passed |
| Build | Pass |
| E2E (chromium + mobile, 378 listed) | 348 passed, 0 failed, 30 skipped by design |

Plan: `product/remaining-work-plan_v0.1.0.md` lists every open item. A separate review agent checked the plan and the reorganization: file moves, index paths and code claims passed; it found plan gaps (favourites, recents, sidebar groups, R4 and R6 details, page reordering, block resizing), a store name clash, an inaccurate "covers" claim, a broken index table, and three links into the archive. All fixed before merge.

## Phase 45 — Landing page update (LIFE-LANDING-001)

**Branch:** feat/landing-page.

| Gate | Result |
|---|---|
| TypeScript | 0 errors |
| ESLint | Pass, 0 warnings |
| Unit (Vitest) | 696 passed |
| Build | Pass |
| E2E full run on the first commit | 1 failed: TC-WK-E02 (calendar, mobile profile), not related to this change; passed when rerun alone. Logged as BUG-LAND-04 (flaky under load). |
| E2E landing + homepage after review fixes | 58 passed |
| E2E full run after review fixes | See below |
| axe WCAG 2.2 AA on changed sections, all three demo views | 0 violations (TC-LAND-E04) |

New tests: TC-LAND-E01 to E05; TC-PF-007 rewritten. A separate review agent checked the work; findings BUG-LAND-01 to 03 fixed.

Not verified: a screen reader; Firefox and WebKit; the live site.

## Phase 44 — Customizable Home (LIFE-HOME-001)

**Branch:** feat/home-widgets.

| Gate | Result |
|---|---|
| TypeScript | 0 errors |
| ESLint | Pass, 0 warnings |
| Unit (Vitest) | 696 passed (TC-HOME-001 to 005 new) |
| Build | Pass |
| E2E (chromium + mobile, 368 listed) | Passed, 0 failed (phone-only and desktop-only cases skipped by design) |
| axe WCAG 2.2 AA on Home edit mode | 0 violations (TC-HOME-E04) |

New tests: TC-HOME-E01 to E05. A separate review agent checked the work; findings BUG-HOME-02 and 03 fixed.

Not verified: a screen reader reading the announcements; Firefox and WebKit; the live site.

## Phase 43 — Split view (LIFE-SPLIT-001)

**Branch:** feat/split-view.

| Gate | Result |
|---|---|
| TypeScript | 0 errors |
| ESLint | Pass, 0 warnings |
| Unit (Vitest) | 691 passed |
| Build | Pass |
| E2E (chromium + mobile, 358 listed) | Passed, 0 failed (phone-only and desktop-only cases skipped by design) |

New tests: TC-SPLIT-E01 to E05. A separate review agent checked the work; findings BUG-SPLIT-02 and 03 fixed.

Not verified: links between pages inside the reading pane (no demo page has one); Firefox and WebKit; the live site.

## Phase 42 — Layout density (LIFE-DENSITY-001)

**Branch:** feat/density.

| Gate | Result |
|---|---|
| TypeScript | 0 errors |
| ESLint | Pass, 0 warnings |
| Unit (Vitest) | 691 passed |
| E2E (chromium + mobile, 348 listed) | Passed, 0 failed (phone-only and desktop-only cases skipped by design) |

New tests: TC-DENSITY-E01 to E04. A separate review agent checked the work; findings BUG-DENSITY-01 to 03 fixed. A manual check found the not-found page issue first.

Not verified: screenshots of Compact and Spacious (the browser pane was hidden, so the check was done by reading sizes from the page); Firefox and WebKit; the live site.

## Phase 41 — Return to your place (LIFE-RESUME-001)

**Branch:** feat/resume-place.

| Gate | Result |
|---|---|
| TypeScript | 0 errors |
| ESLint | Pass, 0 warnings |
| Unit (Vitest) | 691 passed (TC-RESUME-001 new) |
| Build | Pass |
| E2E (chromium + mobile) | 311 passed, 27 skipped, 0 failed |
| Resume tests under load (5 to 8 repeats, 8 workers) | 40 of 40 and 64 of 64 passed |

New tests: TC-RESUME-E01 to E06. Two separate review agents checked the work; findings are BUG-RESUME-01 to 05, all fixed. After the second review: resume tests 60 of 60 under load (6 repeats, 8 workers).

Failures found on the way (not hidden): E03 and E04 failed under load by 4 to 43 px. Smooth scrolling was found as the cause by logging the scroll position over time after Back (BUG-RESUME-03).

Not verified: Firefox and WebKit for this feature; the live site.

## Phase 40 — Dependency security updates

**Branch:** chore/dependency-security.

| Gate | Result |
|---|---|
| `npm audit` | 24 issues before (3 critical, 8 high); 0 after |
| TypeScript | 0 errors |
| ESLint | Pass, 0 warnings |
| Unit (Vitest 4) | 690 passed |
| Build and GitHub Pages build (Vite 6) | Pass |
| E2E (Playwright, chromium + mobile) | 303 passed, 25 skipped, 0 failed |

Changes: `npm audit fix`; React Router 6.28 to 7.18 (the only issue in the shipped app: open redirect and slow pattern matching); Vite 5 to 6 and Vitest 2 to 4 (development tools).

New test: TC-STATES-E09. React Router 7 runs page changes as React transitions, which can keep the old page on screen while the new one downloads; this test opens a slow page from the sidebar and confirms "Loading page…" still shows. It passed.

Not verified: the live site after deploy.

## Phase 39 — Accessibility pass

**Branch:** feat/a11y-pass. **Spec:** accessibility-pass_v0.1.0 (LIFE-A11Y-001). **Standard:** WCAG 2.2 AA.

| Gate | Result |
|---|---|
| TypeScript | 0 errors |
| ESLint | Pass, 0 warnings |
| Unit (Vitest) | 690 passed |
| Build | Pass |
| E2E (Playwright, chromium + mobile) | 302 passed, 24 skipped, 0 failed |
| Firefox (ALL_BROWSERS=1) | TC-IX-004 drag and TC-A11Y-E04 keyboard move pass |
| WebKit (ALL_BROWSERS=1) | TC-A11Y-E04 passes. TC-IX-004 drag fails, and fails the same way with the board code from `main`: a limit of Playwright's WebKit on Windows, not a regression. Safari itself not tested. |

New tests: TC-A11Y-E01 (18 screens at 320, 390, 768, 1280 px: axe WCAG 2.2 A/AA and no sideways scroll), E02 (dark mode), E03 (phone drawer), E04 (keyboard move), E05 (motion setting). Skipped: the per-screen audit and dark-mode check run in one browser project only (they set their own widths).

Audit result before fixes: 5 distinct problems on 18 screens (target size, three name mismatches, one contrast, one sideways scroll). All fixed; the audit now passes on every screen and width.

Changed tests: life-collections uses the new "Log it: name" label.

Review: separate agent with no part in the build, read-only. 1 high (a test that could not fail), 4 medium, 5 low. All fixed (BUG-A11Y-08 to 13). A second separate agent checked the fixes: 1 medium, 4 low, all fixed (BUG-A11Y-14); TC-A11Y-E04 then passed in Chromium, mobile, Firefox and WebKit.

Dependency check: `npm audit` reports 24 issues, all present before this branch; the new development-only tool adds none. Only React Router affects the shipped app. Handled in the next change.

Not verified: screen reader test by a person (NVDA or VoiceOver); Safari on a Mac; the live site after deploy.

## Phase 38 — Interface states

**Branch:** feat/ui-states. **Spec:** ui-states_v0.1.1 (LIFE-STATES-001).

| Gate | Result |
|---|---|
| TypeScript | 0 errors |
| ESLint | Pass, 0 warnings |
| Unit (Vitest) | 690 passed |
| Build | Pass; the development-only crash page is not in the build |
| E2E (Playwright, chromium + mobile) | 277 passed, 5 skipped, 0 failed |

New tests: TC-STATES-001 to 003 (unit), TC-STATES-E01 to E08 (browser). Skipped on the phone run: the parts of E03 and E07 that use the sidebar, which is a drawer on phones; the desktop run covers them.

Changed tests: in TC-BT (budget) and phase 23b tests, `getByText(name)` now uses `{ exact: true }`, because the new "… added: name" message also contains the name. Each negative check still sits beside a positive check on the same list. TC-JT-006 failed on the phone because the new message covered the job list behind the full-screen panel; fixed in the product (BUG-STATES-04), not the test. `scripts/spa-routes.test.ts` leaves out the development-only `dev-crash` route, which has no production entry point.

Review: separate agent with no part in the build, read-only. 0 high, 5 medium, 5 low. Fixed all 10 (BUG-STATES-01 to 09 in bug-fix-log v0.15.0). A second separate agent then checked the fixes: 0 high, 2 medium, 3 low. Fixed both medium and one low (BUG-STATES-10 to 12); gates rerun after: 690 unit, build pass, 277 passed and 5 skipped.

Unexplained: setting the full-screen error page on the pathless root route stopped the loading message from appearing in TC-STATES-E01 every time. It is set on the home and dashboard routes instead, where the test passes. A failure in the root layout itself still shows the router's default page.

Not verified: screen reader pass by a person; Firefox and Safari messages (matched from their documented wording, not run); the live site after deploy.

## Phase 37 — List view and saved filters

**Branch:** feat/list-view. **Spec:** list-view-and-saved-filters_v0.1.1 (LIFE-VIEWS-001).

| Gate | Result |
|---|---|
| TypeScript | 0 errors |
| ESLint | Pass, 0 warnings |
| Unit (Vitest) | 687 passed |
| Build | Pass |
| E2E (Playwright, chromium + mobile) | 263 passed, 3 skipped, 0 failed |

New tests: TC-VIEWS-001 to 011 (unit), TC-VIEWS-E01 to E05 (browser).

Changed test: TC-IX-004 (board drag and drop) failed on this branch every time and passed on `main`. Cause: Playwright `dragTo` presses, then scrolls the target into view before the first move; the page is now taller, so Chromium started the drag from the card that had moved under the pointer. The test now presses, moves a little, then moves to the column, as a person does. Its checks are unchanged (card in In progress, toast, Undo). Correction: earlier full runs on this branch named the Library test in the output; that was the line reporter showing the test running at the time. The failing test was TC-IX-004 each time. Library passed 18 of 18 on its own.

Manual checks in the browser pane: list view and toolbar wrap at 375 px; groups correct; no layout shift on the board at 1280 x 720.

Review: separate agent with no part in the build, read-only. 0 high, 4 medium, 9 low. Fixed all 4 medium and 6 low (BUG-VIEWS-01 to 10 in bug-fix-log v0.14.0). Not fixed: due-today tasks still use the overdue colour (existing behaviour); groups refresh on the next render after midnight, not at midnight; `useViewMode` hook kept (now only its type is used).

Not verified: screen reader pass by a person; the live site after deploy.

## Phase 36 — Side panel

**Branch:** feat/side-panel. **Spec:** side-panel_v0.1.1 (LIFE-PANEL-001).

| Gate | Result |
|---|---|
| TypeScript | 0 errors |
| ESLint | Pass |
| Unit (Vitest) | 676 passed |
| Build | Pass |
| E2E (Playwright, chromium + mobile) | 253 passed, 3 skipped, 0 failed |

New tests: TC-PANEL-001 to 003 (unit), TC-PANEL-E01 to E06 (browser, including 390 px focus and 1280 px layout). Changed: TC-JT-006 and TC-PR-003 now close the panel after saving, since Save keeps it open; their checks that the edit was saved are unchanged.

Manual checks in the browser pane: panel beside the task list at 1280 px; full screen at 676 px; focus on the panel heading after opening.

Review: separate agent with no part in the build, read-only. 9 findings, 0 high. Fixed 1 to 7 and 9 (BUG-PANEL-01 to 08 in bug-fix-log v0.13.0). Not fixed: 8, unused "Edit" branches in the three pages' pop-up forms (cleanup only, no effect on users).

Not verified: screen reader pass by a person; the live site after deploy.

## Phase 35 — Calendar (month, week, day)

**Branch:** feat/week-planner. **Spec:** calendar_v0.2.1 (LIFE-WEEK-001).

| Gate | Result |
|---|---|
| TypeScript | 0 errors |
| ESLint | Pass |
| Unit (Vitest) | 673 passed |
| Build | Pass |
| E2E (Playwright, chromium + mobile) | 241 passed, 0 failed |

New tests: TC-WK-001 to 014 (unit), TC-WK-E01 to E06 (browser). TC-NAV sidebar test strengthened: it now proves the search lists results before checking the assistant is absent.

Manual checks in the browser pane: month view at 800 px and 390 px; no sideways scrolling at 390 px.

Review: separate agent with no part in the build, read-only. 11 findings, 0 high. Fixed 1 to 8, 10 and 11 (BUG-CAL-01 to 09 in bug-fix-log v0.12.0). Not fixed: 9, cramped month cells at 768 px (known limit).

Not verified: phone legend and new target sizes seen on screen; screen reader pass by a person; the live site after deploy.

## Phase 34 — AI Assistant hidden, portfolio address, Landing page link

**Branch:** chore/hide-assistant. **Decisions:** HD-004, HD-005.

| Gate | Result |
|---|---|
| TypeScript | 0 errors |
| ESLint | Pass |
| Unit (Vitest) | 659 passed |
| Build | Pass |
| E2E (Playwright, chromium + mobile) | 229 passed, 3 skipped, 0 failed |

New tests: TC-NAV-E01 (portfolio and Landing page links), TC-NAV-E02 (assistant hidden everywhere; old address redirects).

Review: small navigation and link change with no new logic; covered by the new e2e tests. No separate review agent run for this phase.

## Phase 33 — Link library and colour themes

**Branch:** feat/library. **Specs:** link-library_v0.1.1, colour-themes_v0.1.1.

| Gate | Result |
|---|---|
| TypeScript | 0 errors |
| ESLint | Pass |
| Unit (Vitest) | 659 passed (AA contrast now also on the mist background, all 10 theme looks) |
| Build | Pass |
| E2E (Playwright, chromium + mobile) | 225 passed, 3 skipped, 0 failed |

New tests: TC-LIB-001..014 (unit), TC-LIB-E01..E03, TC-UI-012..013.

Independent review (separate agent): 2 high, 2 medium, 8 low. All fixed; see bug-fix-log_v0.11.0 (BUG-LIB-01..09, BUG-TH-01..03).

Manual checks: Library and Settings (Ocean, dark) viewed in the browser.

Not verified: GitHub Pages deploy after push (no `gh` CLI here).

## Phase 32 — Food, Music, Watch & Read, icons, logo, colour themes

**Branch:** feat/collections. **Specs:** food-tracker_v0.1.1, music-and-watch-read_v0.1.1, LIFE-THEME-001 (in progress).

| Gate | Result |
|---|---|
| TypeScript (`npm run typecheck`) | 0 errors |
| ESLint (`npm run lint`) | Pass |
| Unit (Vitest) | 536 passed (includes AA contrast for 5 colour themes x 2 modes) |
| Build | Pass |
| E2E (Playwright, chromium + mobile) | 217 passed, 3 skipped, 0 failed |

New tests: TC-FD-001..011 (unit), TC-SH-001..007 (unit), TC-FD-E01..E03, TC-SH-E01..E04, TC-PG-E18 (no emoji, icons stored by name), TC-UI-004..006 (theme contrast and boot script), TC-UI-012 (colour theme).

Independent review (separate agent, no part in the work): 0 high, 2 medium, 5 low, 3 spec mismatches. All fixed; see bug-fix-log_v0.10.0 (BUG-LC-01..07).

Manual checks: Food, Music, Watch & Read and Settings (Ocean, dark) checked in the browser at desktop width; logo shown in header, sidebar, mockup and favicon.

Not verified: GitHub Pages deploy after push (no `gh` CLI here).

## Phase 31 — Markdown folder import and quick capture (roadmap R2)

### What changed
- LIFE-IMPORT-001: **Import folder** on Pages turns a folder of `.md` files (for example an Obsidian vault) into nested pages, with links between files rewritten to page links. Preview, skip list, storage estimate, Replace and Undo. Files are read on the device only.
- Editor: a plain click on a link to another LifeOS page opens it in the app.
- LIFE-INBOX-001: **Quick capture** (Alt+C, sidebar, Ctrl+K) saves a task, a note or an idea; notes and ideas go under an **Inbox** page.
- Case study highlights removed from the landing page at the owner's request.

### Private data check
- The planner was dry-run once against the owner's vault in a throwaway test that printed counts only and was deleted at once: 117 pages, 485 links (445 resolved), 837 KB, nothing blocking. No vault content was written to the repository, tests, logs or docs. Tests use the synthetic `tests/fixtures/sample-vault`.
- `git diff main` was searched for vault names and personal terms before the commit; the only match was the generic phrase "an Obsidian vault" in dialog copy.

### Test cases
| ID | Type | Result |
|---|---|---|
| TC-IM-001..009 | Unit, planner | Pass |
| TC-IM-010 | Unit: links in code blocks and inline code stay as written | Pass (added after review) |
| TC-IM-011 | Unit: files differing only by case get separate pages | Pass (added after review) |
| TC-IM-012 | Unit: reference links rewritten; images become plain links | Pass (added after review) |
| TC-IM-E01 | E2E: preview, import, nested pages, link opens the page, survives reload | Pass (chromium, mobile-chrome) |
| TC-IM-E02 | E2E: Undo; Replace; Undo after Replace restores the earlier import | Pass (chromium, mobile-chrome) |
| TC-QC-001 | E2E: Alt+C captures a task; an undone capture does not reach Tasks | Pass (chromium, mobile-chrome) |
| TC-QC-002 | E2E: an idea becomes an Inbox page with its extra lines as text | Pass (chromium, mobile-chrome) |
| TC-QC-003 | E2E: Undo removes a captured note | Pass (chromium, mobile-chrome) |

### Independent review (separate agent, no part in the build)
12 findings; all fixed except where noted. See bug-fix log v0.9.0, BUG-IM-01..08 and BUG-QC-01..03.

| # | Finding | Severity | Outcome |
|---|---|---|---|
| 1 | Links inside code were rewritten | High | Fixed, TC-IM-010 |
| 2 | Case-only file name differences shared one page id | High | Fixed, TC-IM-011 |
| 3 | Alt+C fired while typing (Option+C types ç on Mac) | Medium | Fixed: ignored in fields and the editor |
| 4 | Enter saved during IME composition | Medium | Fixed |
| 5 | Storage estimate ignored growth on first edit | Medium | Fixed: estimate allows 3× for edited pages |
| 6 | Undo after Replace used two saves | Medium | Fixed: one save; TC-IM-E02 |
| 7 | Reference-style links not rewritten | Low | Fixed, TC-IM-012 |
| 8 | Empty folder gave no feedback | Low | Fixed |
| 9 | One unreadable file failed the whole import; files read before the count check | Low | Fixed |
| 10 | Imported images would load from the web when viewed | Low | Fixed: images become plain links |
| 11 | Undoing the first capture left an empty Inbox | Low | Fixed |
| 12 | TC-QC-001 did not test Undo | Low | Fixed |

### Gates (after fixes)
| Gate | Result |
|---|---|
| `npm run typecheck` | 0 errors |
| `npm run lint` | Pass, 0 warnings |
| `npx vitest run` | 146 passed (includes 9 food-suggestion tests from the next phase) |
| `npm run build` | Pass |
| `npx playwright test` | 199 passed, 3 skipped (drag tests skipped on mobile by design) |

### Not verified
- The GitHub Actions deploy run after push (`gh` is not available here).
- Real mouse drag in a browser pane (covered by Playwright only).

### Standards readiness
- ISO 27001 / SOC 2 / DPTM: imported files never leave the device; the import shows its storage use before saving; nothing half-saves.
- ISO 9001: new behaviour has TC IDs; review by a separate agent; findings traced to fixes.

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
| v0.57.0 | 2027-01-02 | Phase 57: version 0.1.1 is prepared. |
| v0.56.0 | 2027-01-02 | Phase 56: two promises without a browser test. |
| v0.55.0 | 2027-01-02 | Phase 55: only web addresses become links. |
| v0.54.0 | 2027-01-01 | Phase 54: two unsteady tests on GitHub corrected. |
| v0.53.0 | 2027-01-01 | Phase 53: privacy, accessibility and main browsers checked. |
| v0.52.0 | 2027-01-01 | Phase 52: local day in backup file names. |
| v0.51.0 | 2027-01-01 | Phase 51: password for the backup file; gates and review outcomes. |
| v0.50.1 | 2027-01-01 | Phase 50: how it was released. |
| v0.50.0 | 2026-12-31 | Phase 50: faults that lost work repaired (LIFE-SAVE-001); gates and review outcomes. |
| v0.49.0 | 2026-12-28 | Phase 49: AI key code removed, two-tab edits kept, Node 24; gates and review outcome. |
| v0.48.0 | 2026-12-28 | Phase 48: Goals, shared Undo and restore fixes, audit. |
| v0.47.0 | 2026-12-11 | Phase 47: CI browser tests fixed; navigation fixes. |
| v0.46.0 | 2026-12-11 | Phase 46: docs organized into current and archive; remaining work plan. |
| v0.45.0 | 2026-12-11 | Phase 45: landing page update; gates. |
| v0.44.0 | 2026-12-11 | Phase 44: customizable Home; gates. |
| v0.43.0 | 2026-12-11 | Phase 43: split view; gates. |
| v0.42.0 | 2026-12-11 | Phase 42: layout density; gates. |
| v0.41.0 | 2026-12-11 | Phase 41: return to your place; gates. |
| v0.40.0 | 2026-12-11 | Phase 40: dependency security updates; gates. |
| v0.39.0 | 2026-12-11 | Phase 39: accessibility pass; review outcomes and gates. |
| v0.38.0 | 2026-12-11 | Phase 38: interface states (loading, slow, error, offline, storage, copy, form focus, success); review outcomes and gates. |
| v0.37.0 | 2026-12-11 | Phase 37: list view and saved filters; review outcomes and gates. |
| v0.36.0 | 2026-12-10 | Phase 36: side panel; review outcomes and gates. |
| v0.35.0 | 2026-12-10 | Phase 35: Calendar (month, week, day); review outcomes and gates. |
| v0.34.0 | 2026-12-10 | Phase 34: AI Assistant hidden, new portfolio address, Landing page link. |
| v0.33.0 | 2026-12-10 | Phase 33: link library, colour theme fixes; review outcomes and gates. |
| v0.32.0 | 2026-12-10 | Phase 32: Food, Music, Watch & Read, emoji removal, logo, colour themes; review outcomes and gates. |
| v0.31.0 | 2026-12-10 | Phase 31: Markdown folder import, quick capture, highlights removed; review outcomes and gates. |
| v0.30.0 | 2026-12-10 | Phase 30: frontend only, undo toasts, shortcuts, board drag and drop, landing effects; gates, e2e history, review outcomes. |
| v0.29.0 | 2026-12-10 | Phase 29: templates, sidebar choices, Ctrl+K quick actions, rebuilt Today; review outcomes. |
| v0.28.0 | 2026-12-10 | Phase 28: browser-only workspace with backup/restore, page-body search, CI with e2e and gated deploys. |
