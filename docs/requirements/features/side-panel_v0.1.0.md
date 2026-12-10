# LIFE-PANEL-001 — Side Panel

**Feature ID:** LIFE-PANEL-001
**Version:** v0.1.0
**Date:** 2026-12-10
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
| FR-PANEL-01 | A reusable side panel: fixed to the right, 440 px wide on screens 768 px and wider; full screen below that. It has a heading and a Close button. |
| FR-PANEL-02 | On wide screens the page behind stays usable: no dark overlay, no focus trap. Clicking another record switches the panel to it. |
| FR-PANEL-03 | Escape (while focus is in the panel) and Close both close it. On opening or switching, focus moves to the panel heading; on closing, focus returns to what opened it if it is still on the page. |
| FR-PANEL-04 | Tasks, Job Tracker and Projects open an existing record in the panel (title click and Edit button). Creating a new record still uses the pop-up form. |
| FR-PANEL-05 | The open record is in the address (`?open=<id>`). Back closes the panel; a link with `?open=` opens that record. An unknown id shows "This item no longer exists." |
| FR-PANEL-06 | Save applies the change and keeps the panel open. A toast offers Undo, which restores the previous values only if the saved values are still in place (a later edit is never overwritten). |
| FR-PANEL-07 | Calendar: each task has a Details button and each follow-up opens its application, both in the panel on the Calendar page. |

Out of scope: inline editing without a Save button (autosave), delete from the panel, split view (UX-11), pages in the panel.

## Business Rules

- Switching to another record discards unsaved changes in the panel, as closing does. The form shows the stored values of the new record.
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
| FR-PANEL-07 | TC-PANEL-E04 |

## Standards readiness

- WCAG 2.2 AA: the panel is a labelled dialog region; focus is moved and returned (2.4.3); Close is a named button at least 24 px (2.5.8); nothing depends on hover.
- ISO 27001 / SOC 2 / DPTM: no new data, nothing leaves the browser.
- ISO 9001: requirement IDs mapped to tests; independent review before merge.

## Version History

| Version | Date | Change |
|---|---|---|
| v0.1.0 | 2026-12-10 | Created. |
