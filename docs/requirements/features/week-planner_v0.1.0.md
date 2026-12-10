# LIFE-WEEK-001 — Week Planner

**Feature ID:** LIFE-WEEK-001
**Version:** v0.1.0
**Date:** 2026-12-10
**Owner:** Rory
**Author:** Claude
**Status:** Built, for owner validation
**Standard:** Owner's Standard Confluence functional specification (section order)

---

## Product Overview

LifeOS keeps dates in several modules. The owner chose the week planner from the feature backlog: one view of the week built from data that already exists, with nothing new to keep up.

## Objective

See and plan the whole week in one place: what is due, who to follow up with, which habits are done, and what you ate.

## Success Metrics

| Metric | Target |
|---|---|
| Places to check to plan a week | One page instead of four |
| Steps to add a task for a given day | Type and press Enter in that day |
| Data sent off the device | None |

## Target Users

The workspace owner.

## Scope

| ID | Requirement |
|---|---|
| FR-WEEK-01 | Route `/dashboard/week`, in the sidebar under Today and in Ctrl+K search. Like Today, it is always shown. |
| FR-WEEK-02 | Shows one week, Monday to Sunday, in local dates. Previous week, next week and This week buttons. Today is marked. |
| FR-WEEK-03 | Each day lists tasks due that day (from Tasks `dueDate`). Ticking one marks it done (or back to to-do), with Undo. Done tasks stay listed, struck through. |
| FR-WEEK-04 | Each day lists job follow-ups (Job Tracker `followUpDate`) for applications that are still open (not offer, rejected or closed). |
| FR-WEEK-05 | Each day shows every habit as a check button. Days up to today can be ticked; future days are read-only. |
| FR-WEEK-06 | Each day lists the meals logged (Food meal log). |
| FR-WEEK-07 | Each day has an "Add a task" field; Enter adds a to-do task due that day, with Undo. |
| FR-WEEK-08 | When the week shown contains today, an Overdue strip lists unfinished tasks due before this week. |
| FR-WEEK-09 | A summary line counts the week: tasks done of due, habit check-ins of possible, follow-ups, meals. |

Out of scope: dragging items between days, time-of-day scheduling, external calendars (no server; DEC-030), projects (they have no dates).

## Business Rules

- Weeks start on Monday (ISO 8601 week).
- All dates are local calendar dates (YYYY-MM-DD), never UTC, so "today" is right in every time zone.
- Undated tasks are not shown.
- Habit check-ins possible = number of habits × days up to and including today in the shown week.

## Requirements (scenarios)

**Scenario: tick off a task from the planner**
Given a to-do task due Wednesday of this week
When the user ticks it in Wednesday's column
Then it is marked done in Tasks too, and Undo puts it back to to-do.

**Scenario: plan a task**
When the user types "Book dentist" into Friday's field and presses Enter
Then a to-do task "Book dentist" due that Friday appears there and in Tasks.

## Test Traceability

| Requirement | Tests |
|---|---|
| FR-WEEK-02 week maths, FR-WEEK-03..06, 08, 09 grouping | TC-WK-001..008 (unit, `weekPlanner.test.ts`) |
| FR-WEEK-03, FR-WEEK-07 | TC-WK-E01 |
| FR-WEEK-02 navigation, FR-WEEK-05 | TC-WK-E02 |
| FR-WEEK-01 wiring | TC-WK-E03 |

## Standards readiness

- ISO 27001 / SOC 2 / DPTM: reads only data already stored in the browser; nothing new stored except tasks the user adds.
- ISO 8601: Monday-start weeks and YYYY-MM-DD dates.
- WCAG 2.1 AA: each day is a labelled region; checkboxes and buttons have names; colours come from the tested theme palette.
- ISO 9001: requirement IDs mapped to tests; independent review before merge.

## Version History

| Version | Date | Change |
|---|---|---|
| v0.1.0 | 2026-12-10 | Created. Owner picked the week planner from the feature backlog. |
