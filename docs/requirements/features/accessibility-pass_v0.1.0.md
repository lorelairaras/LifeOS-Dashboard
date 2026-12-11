# LIFE-A11Y-001 — Accessibility Pass

**Feature ID:** LIFE-A11Y-001
**Version:** v0.1.0
**Date:** 2026-12-11
**Owner:** Rory
**Author:** Claude
**Status:** Built, for owner validation
**Standard:** WCAG 2.2 AA (W3C); owner's Standard Confluence functional specification (section order)
**Source:** Design direction UX-07 (keyboard alternative to drag), UX-12 (motion setting), research P0 item "Improve responsive design and accessibility".

---

## Product Overview

LifeOS should work the same for someone using a keyboard, a screen reader, a phone at 320 px or a reduced-motion setting as for someone with a mouse on a wide screen. This pass closes the known gaps and adds automated checks so new gaps are caught before release.

## Objective

Every screen meets WCAG 2.2 AA in automated checks at 320, 390, 768 and 1280 px, in light and dark mode. Every drag has a non-drag way to do the same thing. Motion can be turned off inside LifeOS.

## Scope

| ID | Requirement | Before | After |
|---|---|---|---|
| FR-A11Y-01 | Moving a board card without dragging (WCAG 2.5.7) | Only by opening the card and changing its status | The card's handle is a button. Pressing it (click, tap, Enter or Space) opens "Move to" with the other columns. Arrow keys, Home and End move through the list; Enter moves the card; Escape closes and returns focus to the handle. After a move, focus follows the card to its new column, and the usual "Moved to …" message with Undo appears. Dragging the handle still works. Applies to Tasks, Job Tracker and Projects. |
| FR-A11Y-02 | Motion setting | Followed the device's reduced-motion setting only | Settings › Appearance › Motion: "Match device" (default) or "Reduce motion". Reduce motion turns off animations and transitions everywhere in LifeOS, including the landing page tilt effects, and is applied before the first paint so nothing moves while the page loads. Remembered on this device. |
| FR-A11Y-03 | No sideways scrolling | Landing page scrolled 28 px sideways at 320 px | No screen scrolls sideways at 320, 390, 768 or 1280 px. |
| FR-A11Y-04 | Target size (WCAG 2.5.8) | Page tree expand buttons were 20 × 24 px | 24 × 24 px. |
| FR-A11Y-05 | Spoken names match visible text (WCAG 2.5.3) | Search, Food "Log it", landing logo and prompt previews were announced with words not shown on screen | Names start with, or are, the visible words. The prompt body preview is a second click area for the title button, so it is left out of the keyboard order. |
| FR-A11Y-06 | Text contrast (WCAG 1.4.3) | Rose tags were 4.38:1 on a tinted background | Rose deepened to meet 4.5:1. |

Out of scope: a manual screen reader test (needs a person; recorded as not verified), split view, density settings.

## Message and label rules

- Labels say what happens and name the record: "Move Draft the budget review (now in To do)".
- No technical words. No blame.

## Test Traceability

| Requirement | Tests |
|---|---|
| FR-A11Y-03, 04, 05, 06 | TC-A11Y-E01 (18 screens × 4 widths, axe WCAG 2.2 A/AA + sideways scroll) |
| FR-A11Y-06 dark mode | TC-A11Y-E02 |
| Phone navigation drawer | TC-A11Y-E03 |
| FR-A11Y-01 | TC-A11Y-E04 (keyboard only); TC-IX-004 (drag still works) |
| FR-A11Y-02 | TC-A11Y-E05 |
| Palette contrast | Existing palette unit tests |

## Standards readiness

- WCAG 2.2 AA: 1.4.3, 2.1.1, 2.3.3 (advisory), 2.4.3, 2.5.3, 2.5.7, 2.5.8, 4.1.2.
- Automated checks find part of the issues only; a person must still test with a screen reader (NVDA or VoiceOver) before claiming conformance.
- ISO 9001: requirement IDs mapped to tests; independent review before merge. ISO 27001 / SOC 2: no data leaves the device; the new test tool is development-only.

## Version History

| Version | Date | Change |
|---|---|---|
| v0.1.0 | 2026-12-11 | Created. |
