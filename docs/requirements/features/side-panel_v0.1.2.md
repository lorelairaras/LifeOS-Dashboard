# LIFE-PANEL-001 — Side Panel

**Feature ID:** LIFE-PANEL-001
**Version:** v0.1.2
**Date:** 2026-12-31
**Owner:** Rory
**Author:** Claude
**Status:** Built, for owner validation
**Standard:** Owner's Standard Confluence functional specification (section order)
**Source:** Design direction v0.1.0, item UX-10. Owner chose it as the next build.

---

## Product Overview

Editing a task, job application or project opened a pop-up that covered the page. You could not see the list, the board or the calendar while you edited. The side panel opens the record beside the page instead.

## Objective

Read and edit one record while the page you came from stays in view and in use.

## Success Metrics

| Metric | Target |
|---|---|
| Page still visible while editing (desktop) | Yes |
| Steps to edit the next record | One click on it; the panel switches |
| Saved changes that can be undone | Every save |

## Target Users

The workspace owner.

## Scope

| ID | Requirement |
|---|---|
| FR-PANEL-01 | A reusable side panel with a heading and a Close button. From 1024 px wide: a 440 px column on the right, and the page area narrows to make room, so nothing is hidden behind it. Below 1024 px: full screen. |
| FR-PANEL-02 | From 1024 px the panel is not modal: the page stays usable and clicking another record switches the panel. Below 1024 px it is modal (`aria-modal="true"`) and Tab stays inside it. |
| FR-PANEL-03 | Escape (while focus is in the panel) and Close both close it. On opening or switching, focus moves to the panel heading; on closing, focus returns to what opened the current record, if it is still on the page. |
| FR-PANEL-04 | Tasks, Job Tracker and Projects open an existing record in the panel (title click and Edit button). Creating a new record still uses the pop-up form. |
| FR-PANEL-05 | The open record is in the address (`?open=<id>`). Opening adds one history entry and switching records replaces it, so Back and Close both return to the page as it was. A link with `?open=` opens that record. An unknown id shows "This item no longer exists." |
| FR-PANEL-06 | Save applies the change and keeps the panel open. A toast offers Undo, which restores the previous values only if the saved values are still in place (a later edit is never overwritten). |
| FR-PANEL-07 | Calendar: each task has a Details button and each follow-up opens its application, in one panel at a time (`?open=task:<id>` or `?open=job:<id>`). Moving between weeks, months and views keeps the panel open. |

Out of scope: inline editing without a Save button (autosave), delete from the panel, split view (UX-11), pages in the panel.

## Business Rules

- Switching to another record discards unsaved changes in the panel, as closing does. The form shows the stored values of the new record.
- While the panel is open, the form keeps what the user typed even if the stored record changes elsewhere (a tick in the Calendar, another tab). Undo from the panel restores the saved values and keeps anything typed since. If the record is deleted elsewhere, the text stays with a notice (LIFE-SAVE-001).
- The panel edits the same stored record as every other view (design principle DP-02).

## Requirements (scenarios)

**Scenario: edit beside the list**
Given the Tasks table
When the user clicks a task title
Then the panel opens on the right with the task's fields, and the table stays visible.

**Scenario: safe Undo**
Given the user saved a new title "B" over "A"
When they change it again to "C" and then press the first toast's Undo
Then the title stays "C".

## Test Traceability

| Requirement | Tests |
|---|---|
| FR-PANEL-06 Undo guard | TC-PANEL-001..003 (unit, `editUndo.test.ts`) |
| FR-PANEL-01..05 on Tasks | TC-PANEL-E01, E02 |
| FR-PANEL-04, 05 on Jobs and Projects | TC-PANEL-E03 |
| FR-PANEL-07 | TC-PANEL-E04, E05 |
| FR-PANEL-01, 02 layout and focus on phones | TC-PANEL-E05 (room made on wide screens), TC-PANEL-E06 (390 px) |

## Standards readiness

- WCAG 2.2 AA: the panel is a labelled dialog region; focus is moved and returned (2.4.3); Close is a named button at least 24 px (2.5.8); nothing depends on hover.
- ISO 27001 / SOC 2 / DPTM: no new data, nothing leaves the browser.
- ISO 9001: requirement IDs mapped to tests; independent review before merge.

## Version History

| Version | Date | Change |
|---|---|---|
| v0.1.2 | 2026-12-31 | Undo keeps later typing; deleted record keeps the text on screen (LIFE-SAVE-001). |
| v0.1.1 | 2026-12-10 | Independent review fixes: side layout from 1024 px with room made for it; modal with focus kept inside below 1024 px; history and focus rules; one Calendar panel at a time; form keeps unsaved typing. |
| v0.1.0 | 2026-12-10 | Created. |
