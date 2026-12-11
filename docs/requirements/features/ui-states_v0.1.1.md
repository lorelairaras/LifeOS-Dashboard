# LIFE-STATES-001 — Interface States

**Feature ID:** LIFE-STATES-001
**Version:** v0.1.1
**Date:** 2026-12-11
**Owner:** Rory
**Author:** Claude
**Status:** Built, for owner validation
**Standard:** Owner's Standard Confluence functional specification (section order)
**Source:** Owner's list of ten states; design direction P0 item "Add loading, error and empty states".

---

## Product Overview

Every screen has moments other than "everything worked": nothing saved yet, still loading, no connection, a refused form. This feature makes each of those moments say what happened, whether work is safe, and what to do next, in the same voice and layout across the workspace.

## Objective

No blank screens, no false success messages, and no dead ends. A problem in one page never takes down the sidebar.

## Background: what LifeOS is

LifeOS runs in the browser and keeps data in this browser's storage. It has no server and no sign-in. That shapes three of the states:

- **Loading** is about downloading a page's code the first time it opens. Saved data loads at once.
- **No internet** does not lose work; it only stops pages that have not been opened yet.
- **Session expired** does not apply: there is no account or session. See the table.

## Scope

| ID | State | Before this feature | Requirement |
|---|---|---|---|
| FR-STATES-01 | Empty | Empty messages with a next step on Tasks, Job Tracker, Projects, Prompts, Budget, Library and collections | Kept. Audited; no change needed. |
| FR-STATES-02 | Loading | Plain "Loading…" text, shown at once | Hidden for the first 300 ms so fast loads don't flash, then "Loading page…" with a spinner that stops under reduced motion. Announced to screen readers. |
| FR-STATES-03 | Slow network | None | After 8 s of loading: "This is taking longer than usual. Your connection may be slow." with Reload page. |
| FR-STATES-04 | Error | Any crash replaced the whole app with a full-screen message | A crash in one page shows a message in that page only; the sidebar keeps working. "Try again" re-renders the page; Reload page reloads. Moving to another page clears the message. If the workspace frame itself fails, a full-screen message with Reload page and Back to home replaces the developer error page. |
| FR-STATES-05 | No internet | None | While offline, a notice at the top of the workspace says work is still saved and unopened pages will load when back online. When the connection returns, "Back online" shows for 4 s. A page that cannot download while offline says so, without offering a Reload that would fail. |
| FR-STATES-06 | Page failed to download while online | Full-screen crash | "This page couldn't load": the connection may have dropped, or LifeOS was updated. Reload page gets the latest version. |
| FR-STATES-07 | No search results | Present in the command palette, list views, Library and collections, each with a way out | Kept. Audited; no change needed. |
| FR-STATES-08 | Permission denied | Save failures shown per page; a blocked clipboard still showed "Copied!" | (a) When the browser blocks storage, a notice says changes last only until the tab closes and how to allow site data. When storage is full, a separate notice says new changes can't be saved and to back up and delete old records. (b) When the browser blocks the clipboard, the copy button says "Couldn't copy" and how to copy by hand, and does not record a use. Its accessible name starts with the visible words, and keyboard focus stays on the button. |
| FR-STATES-09 | Session expired | — | Not applicable: no sign-in exists. If accounts are added later, the expired-session message must keep unsaved input and return the user to the same place after signing in. Recorded in human-decisions as a future requirement. |
| FR-STATES-10 | Form validation | Errors shown beside fields and announced; focus stayed on the Save button | On a refused save, focus moves to the first field with an error, in all nine forms that check input (task, job application, project, prompt, budget entry, food, meal, link, collection item). |
| FR-STATES-11 | Success | Toasts for edit, move and delete; creating a record showed nothing | Creating a task, job application, project, prompt or budget entry shows "… added: name" with Undo. Undo removes the record only if it has not been changed since; otherwise it keeps it and says so. The same applies to quick capture and Library imports. |

Also fixed while here: new records and saved views get an id even where the browser withholds `crypto.randomUUID` (plain http on a local network address).

Out of scope: a service worker for full offline use; retrying a failed page download without a reload; skeleton screens (saved data loads at once, so there is nothing to wait for).

## Message rules

- Say what happened, in plain words, then whether saved work is safe, then the next step.
- Problems that need attention now use `role="alert"`; good news uses `role="status"`.
- No apologies, no blame, no technical terms (no "chunk", "fetch", "quota").

## Test Traceability

| Requirement | Tests |
|---|---|
| FR-STATES-04, 06 load-error detection | TC-STATES-001 (unit) |
| FR-STATES-08a storage check, ids without randomUUID | TC-STATES-002, 003 (unit) |
| FR-STATES-02, 03 | TC-STATES-E01 |
| FR-STATES-05 | TC-STATES-E02 |
| FR-STATES-04, 05, 06 page download fails | TC-STATES-E03 |
| FR-STATES-08a | TC-STATES-E04 |
| FR-STATES-08b | TC-STATES-E05 |
| FR-STATES-10, 11 | TC-STATES-E06 |
| FR-STATES-04 page crash, Try again, moving on | TC-STATES-E07 (uses a development-only page that fails on purpose) |
| FR-STATES-11 Undo keeps an edited record | TC-STATES-E08 |

## Standards readiness

- WCAG 2.2 AA: 3.3.1 error identification and 2.4.3 focus order (form focus); 4.1.3 status messages (alerts and status roles); 2.3.3 / reduced motion (spinner).
- ISO 27001 / SOC 2: errors log to the browser console only; no data leaves the device. Blocked storage is disclosed rather than silently losing work (availability and integrity of the user's own data).
- ISO 9001: requirement IDs mapped to tests; independent review before merge.

## Version History

| Version | Date | Change |
|---|---|---|
| v0.1.1 | 2026-12-11 | Independent review changes: Undo keeps edited records, storage full told apart from blocked, nine forms, full-screen fallback, copy button name and focus, E07 and E08. |
| v0.1.0 | 2026-12-11 | Created. |
