# LIFE-SPLIT-001 — Split View

**Feature ID:** LIFE-SPLIT-001
**Version:** v0.1.0
**Date:** 2026-12-11
**Owner:** Rory
**Author:** Claude
**Status:** Built, for owner validation
**Standard:** Owner's Standard Confluence functional specification (section order)
**Source:** Design direction UX-11; research section 4, "Split-screen editing: read a reference while taking notes beside it".

---

## Product Overview

While writing a page, read another page beside it: research notes next to a draft, a reference next to a summary.

## Objective

No switching back and forth between two pages to copy or compare.

## Scope

| ID | Requirement |
|---|---|
| FR-SPLIT-01 | On a page, **Open beside** opens a reading pane next to the editor. Side by side on wide screens (1280 px and up); below that the pane sits under the page, so the page being written keeps a usable width. |
| FR-SPLIT-02 | The pane lists every other page ("Page to read"); the page being edited is not offered. |
| FR-SPLIT-03 | The chosen page is shown for reading only. Only one copy of a page is ever being edited, so the pane can never save over it. |
| FR-SPLIT-04 | **Open** switches to the chosen page; **Close reading pane** removes the pane. |
| FR-SPLIT-05 | The pane is kept in the address (`?beside=`), so Back, a reload and "Where I left off" keep it. |
| FR-SPLIT-06 | On phones the button is hidden; an address that already has a pane shows it below the page, with no sideways scrolling. |
| FR-SPLIT-07 | A deleted or unknown page in the address shows "That page no longer exists. Choose another page to read." |
| FR-SPLIT-08 | Keyboard: opening the pane moves focus to the page list; closing it returns focus to **Open beside**, or to the page title where that button is hidden. |
| FR-SPLIT-09 | A link to another page inside the page being read opens in the pane, not in place of the page being written. |

Out of scope (later, if wanted): editing both pages at once; records (tasks, jobs) beside a page; resizing the pane.

## Data

No new stored data. The pane is part of the address.

## Test Traceability

| Requirement | Tests |
|---|---|
| FR-SPLIT-01 to 05, 08 | TC-SPLIT-E01 |
| FR-SPLIT-06 | TC-SPLIT-E02 |
| FR-SPLIT-07 | TC-SPLIT-E03, E05 (the page itself in the address) |
| FR-SPLIT-03 | TC-SPLIT-E04 (stored data of the page being read is unchanged; the page being written still saves) |
| FR-SPLIT-08 on phones | TC-SPLIT-E05 |
| FR-SPLIT-09 | Not covered by an automated test: the demo pages have no links between pages. |

## Standards readiness

- WCAG 2.2: the pane is a labelled region ("Reading: page name"); the list has a visible label; focus moves predictably (2.4.3); targets are at least 36 px; reflow at 390 px.
- ISO 27001 / SOC 2 / DPTM: no new data; read-only view of the owner's own pages in this browser.

## Version History

| Version | Date | Change |
|---|---|---|
| v0.1.0 | 2026-12-11 | Created. |
