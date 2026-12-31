# LIFE-GOALS-001 — Goals

**Feature ID:** LIFE-GOALS-001
**Version:** v0.1.2
**Date:** 2027-01-01
**Owner:** Rory
**Author:** Claude
**Status:** Built, for owner validation
**Backlog item:** BL-05 (goals part of R5)
**Standard:** Same section order as the other feature specs

---

## Product Overview

LifeOS tracks tasks and projects, but nothing shows what they add up to. Goals adds that: a short list of what the owner is working towards, linked to the work that moves it.

## Objective

See progress on a goal without typing a percentage. Progress always comes from the linked tasks and projects.

## Target Users

The workspace owner.

## Scope

In scope:

- **FR-GOAL-01** Add, edit and delete goals. Adding, editing and deleting can each be undone. A goal has a title (required), a reason, a period (month, quarter or year), a status (active, paused or done), an optional target date, and links to tasks and projects.
- **FR-GOAL-02** Goals are grouped by status, soonest target date first.
- **FR-GOAL-03** Progress is the number of linked items finished out of all linked items. It never shows 100% while a counted item is open. A goal with no counted links shows no percentage.
- **FR-GOAL-04** Deleted records and archived projects do not count, so archiving finished work never lowers progress.
- **FR-GOAL-05** An active goal is marked "Past target date" from the day after its date, in local time.
- **FR-GOAL-06** The list starts empty. LifeOS never invents a goal.
- **FR-GOAL-07** Goals work like other modules: side panel, Ctrl+K, hiding in Settings, backup and restore.
- **FR-GOAL-08** Saving a goal changes only the fields that were edited. Links added or removed in two tabs are merged. If the same text, date, period or status was changed in both, the last save wins and a message offers the other version (LIFE-SAVE-001).
- **FR-GOAL-09** Restoring a backup that lacks a list which holds data in this browser names that list before anything is replaced. Weekly Review answers are named too.

Also changed for Tasks, Jobs and Projects: a late Undo no longer clears unsaved typing in another record, and a refused Undo says why. Undo on the open record keeps anything typed since the save.

Out of scope: habits linked to goals, milestones, reminders, scores, and goals on Home. These stay in the backlog.

## Requirements (scenarios)

**Scenario: progress follows the work**
Given a goal linked to two open tasks
When one task is marked done
Then the goal shows "1 of 2 done".

**Scenario: older backup**
Given one saved goal, and a backup made before Goals existed
When the owner chooses that file
Then the confirmation says Goals is missing and will be lost, and Cancel changes nothing.

## Decisions for the owner

| # | Decision taken | Alternative |
|---|---|---|
| 1 | Archived projects are left out of progress | Count an archived project as done |
| 2 | A goal is not marked done automatically at 100% | Suggest marking it done |

## Test Traceability

| Requirement | Tests |
|---|---|
| FR-GOAL-01 | TC-GOAL-E01, E03, E04, E09 |
| FR-GOAL-02 | TC-GOAL-006 |
| FR-GOAL-03, 04 | TC-GOAL-001, 002, 003, 008, E02 |
| FR-GOAL-05 | TC-GOAL-004, 005 |
| FR-GOAL-06 | TC-GOAL-E01 |
| FR-GOAL-07 | TC-GOAL-007, 009; route in the accessibility and 320 to 1440 px overflow suites |
| FR-GOAL-08 | TC-GOAL-010, 011, 012, E07, E11, E12 |
| FR-GOAL-09 | TC-GOAL-009, E10 |
| Undo across records | TC-GOAL-E06 |
| Accessibility | TC-GOAL-E05, E08 |

## Standards readiness

- **WCAG 2.2 AA:** labelled fields, grouped checkboxes, a named progress bar with text beside it, and focus kept after add and delete. Not yet checked by a person with a screen reader.
- **ISO 27001 A.8.13:** goals are in backups. A restore that would lose data says so first.
- **DPTM:** goal text can be personal. It stays in the browser and in the owner's backup file, which is readable text unless a password is set (LIFE-BACKUP-001).
- **SOC 2 / ISO 9001:** requirement IDs, tests and an independent review. No rework expected at audit.

## Version History

| Version | Date | Change |
|---|---|---|
| v0.1.2 | 2027-01-01 | Backups can be protected with a password. |
| v0.1.1 | 2026-12-31 | Saving and Undo follow LIFE-SAVE-001. |
| v0.1.0 | 2026-12-28 | Created and built, including fixes from the independent review. |
