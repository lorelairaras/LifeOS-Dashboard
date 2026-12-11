# LIFE-DENSITY-001 — Layout Density

**Feature ID:** LIFE-DENSITY-001
**Version:** v0.1.0
**Date:** 2026-12-11
**Owner:** Rory
**Author:** Claude
**Status:** Built, for owner validation
**Standard:** Owner's Standard Confluence functional specification (section order)
**Source:** Design direction UX-12 (remaining part); research section 5, "Layout density: comfortable, compact or spacious".

---

## Product Overview

A choice of how much fits on screen in the workspace: Compact, Comfortable (default) or Spacious.

## Objective

Let the owner see more at once on a large screen, or read more easily, without changing the design.

## Scope

| ID | Requirement |
|---|---|
| FR-DENSITY-01 | Settings › Appearance › Density offers Compact, Comfortable and Spacious. Comfortable is the default. |
| FR-DENSITY-02 | The choice scales text and most spacing in the workspace: Compact 93.75%, Spacious 106.25% of the base size. Some sizes are fixed in pixels and do not change: minimum row heights, the side panel and board column widths, the page editor margin and icons. |
| FR-DENSITY-03 | The base size is a percentage, so the browser's own text-size setting still applies. |
| FR-DENSITY-04 | The choice applies before the first paint on workspace addresses, so the page does not jump in size. |
| FR-DENSITY-05 | Public pages are not affected: the landing page, the portfolio, and the not-found page, including when a mistyped workspace address leads there. |
| FR-DENSITY-06 | No sideways scrolling at 320 px wide with Spacious. |

Out of scope: per-page density; separate settings for text size and spacing.

## Data

One value in this browser: `lifeos-density`. No record data.

## Test Traceability

| Requirement | Tests |
|---|---|
| FR-DENSITY-01, 02 | TC-DENSITY-E01 (each choice; kept after a reload) |
| FR-DENSITY-04 | TC-DENSITY-E04 (the app is blocked from loading; only the early script can apply it) |
| FR-DENSITY-05 | TC-DENSITY-E02 (landing page; a mistyped workspace address) |
| FR-DENSITY-06 | TC-DENSITY-E03 (home, tasks, budget and settings at 320 px) |

## Standards readiness

- WCAG 2.2: 1.4.4 Resize Text and 1.4.10 Reflow are kept (percentage base size; no sideways scroll at 320 px). Contrast is unchanged.
- ISO 27001 / SOC 2 / DPTM: a display preference stored in this browser only; no personal data.

## Version History

| Version | Date | Change |
|---|---|---|
| v0.1.0 | 2026-12-11 | Created. |
