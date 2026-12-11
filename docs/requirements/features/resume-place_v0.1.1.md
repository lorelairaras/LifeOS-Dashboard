# LIFE-RESUME-001 — Return to Your Place

**Feature ID:** LIFE-RESUME-001
**Version:** v0.1.1
**Date:** 2026-12-11
**Owner:** Rory
**Author:** Claude
**Status:** Built, for owner validation
**Standard:** Owner's Standard Confluence functional specification (section order)
**Source:** Design direction UX-14; research section 4, "Context preservation: restore the previous page, scroll position and open record".

---

## Product Overview

Coming back to LifeOS, or going back to a page, should put you where you were: the same page, the same place in a long list, the same record open.

## Objective

No re-finding your place after Back, a reload, or reopening the app.

## Scope

| ID | Requirement |
|---|---|
| FR-RESUME-01 | Settings › When LifeOS opens: "Home" (default) or "Where I left off". With "Where I left off", opening LifeOS at its home address goes to the last workspace page you had open on this device, including an open record and filters in its address. Choosing Home from the sidebar during a visit still shows Home. |
| FR-RESUME-02 | Back, Forward and reload return each page to its last scroll position, including pages that load on demand. A link to a page opens it at the top. |
| FR-RESUME-03 | Opening a record in the side panel or changing a filter does not move the list. |
| FR-RESUME-04 | Only workspace addresses are reopened (`/dashboard/…`); anything else saved in storage is ignored. |
| FR-RESUME-05 | Restoring a position is an instant jump, never animated, and is held for about half a second while the page settles; scrolling, tapping or pressing a key ends the hold. |

Notes:

- "When LifeOS opens" applies to the first workspace page of a visit. Going from the landing page to the workspace counts as opening it.
- Opening an address in a tab that already had LifeOS open counts as a reload for scroll position, so that page returns to where it was in this tab.

Open records were already kept in the address (`?open=`) by LIFE-PANEL-001, so a reload or Back keeps them open.

Out of scope: syncing your place between devices (no server); restoring the cursor position inside the page editor.

## Data

Two values in this browser only: the start choice (`lifeos-start-page`) and the last page address (`lifeos-last-page`), plus scroll positions for the current tab (`lifeos-scroll`, cleared when the tab closes). No record content is stored by this feature.

## Test Traceability

| Requirement | Tests |
|---|---|
| FR-RESUME-01 | TC-RESUME-E01 (default Home), TC-RESUME-E02 (last page, Home still works) |
| FR-RESUME-02 | TC-RESUME-E03 (Back after a full page load), TC-RESUME-E06 (reload), TC-RESUME-E04 (Back inside the app; links open at the top, also to a page visited before) |
| FR-RESUME-03 | TC-RESUME-E05 (opening and closing a real record keeps the position) |
| FR-RESUME-04 | TC-RESUME-001 (unit) |
| FR-RESUME-05 | TC-RESUME-E03 and E04 repeated 8 times with 8 workers: 64 of 64 passed |

## Standards readiness

- ISO 27001 / SOC 2: only workspace paths are followed from storage, so an edited value cannot send the browser to another site. No data leaves the device.
- DPTM: stored values are addresses and a preference, held in this browser, removable by clearing site data.
- WCAG 2.2: 2.4.3 focus order is not affected; keeping place reduces effort for people using assistive technology.

## Version History

| Version | Date | Change |
|---|---|---|
| v0.1.0 | 2026-12-11 | Created. |
| v0.1.1 | 2026-12-11 | After review: own scroll rules (React Router scroll restoration removed), FR-RESUME-05, notes on what counts as opening, E05 traceability. |
