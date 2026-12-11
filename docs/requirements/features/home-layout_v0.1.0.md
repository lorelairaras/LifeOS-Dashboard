# LIFE-HOME-001 — Customizable Home

**Feature ID:** LIFE-HOME-001
**Version:** v0.1.0
**Date:** 2026-12-11
**Owner:** Rory
**Author:** Claude
**Status:** Built, for owner validation
**Standard:** Owner's Standard Confluence functional specification (section order)
**Source:** Design direction UX-13; research section 4, "Personalized widgets: rearrange, hide and resize dashboard content".

---

## Product Overview

Home shows six blocks: weekly focus, summary numbers, recent tasks, recent prompts, active projects and quick actions. The owner chooses their order and which ones show.

## Objective

Home shows what matters to the owner first, and nothing they do not use.

## Scope

| ID | Requirement |
|---|---|
| FR-HOME-01 | **Customize home** turns on edit mode; **Done** turns it off. |
| FR-HOME-02 | In edit mode each block has **Up**, **Down** and **Hide**. Up is unavailable on the first block; Down on the last. Moves skip hidden blocks. |
| FR-HOME-03 | Hidden blocks are listed under "Hidden blocks" with a button to show each again. |
| FR-HOME-04 | **Reset layout** restores the default order with every block shown. Shown only when the layout differs from the default. |
| FR-HOME-05 | The layout is kept in this browser and survives a reload. A damaged stored value falls back to the default; blocks added in a later version appear in their default place. |
| FR-HOME-06 | Buttons, not dragging (WCAG 2.5.7). After a move, focus stays on the button used, or moves to the other direction at the top or bottom. Each change is announced to screen readers with the new position or count, so a repeated action is announced again. After Reset, focus moves to Done. |
| FR-HOME-07 | Page order on screen and for assistive technology is the same (WCAG 1.3.2): blocks are rendered in the chosen order, not repositioned with CSS. |
| FR-HOME-08 | Edit mode fits a 320 px screen without sideways scrolling. |
| FR-HOME-09 | On wide screens blocks sit in two columns in order; a narrow block without a narrow neighbour takes the full width, so no row is left half empty. |
| FR-HOME-10 | If storage is blocked, changes still apply for this visit (the connection notice says they are not saved). |

Out of scope, with reasons:

- **Resizing blocks.** The blocks already adapt to the screen width. Choosing sizes adds controls for little gain. Revisit if the owner asks.
- **Drag and drop.** Possible later as an extra, alongside the buttons.

## Data

One value in this browser: `lifeos-home-layout` (order and hidden blocks). No record data.

## Test Traceability

| Requirement | Tests |
|---|---|
| FR-HOME-02, 05 (logic) | TC-HOME-001 to 005 (unit) |
| FR-HOME-01, 02, 05, 06 | TC-HOME-E01 (keyboard move, focus, announcement, reload) |
| FR-HOME-03, 04 | TC-HOME-E02 |
| FR-HOME-02, 06 (ends) | TC-HOME-E03 |
| FR-HOME-08; WCAG | TC-HOME-E04 (320 px; axe WCAG 2.2 AA on edit mode) |
| FR-HOME-06 (repeat), FR-HOME-09 | TC-HOME-E05 |

## Standards readiness

- WCAG 2.2: 2.5.7 (no drag needed), 1.3.2, 2.4.3, 4.1.3 (status messages). Automated check in TC-HOME-E04.
- ISO 27001 / SOC 2 / DPTM: a display preference in this browser only; no personal data.

## Version History

| Version | Date | Change |
|---|---|---|
| v0.1.0 | 2026-12-11 | Created. |
