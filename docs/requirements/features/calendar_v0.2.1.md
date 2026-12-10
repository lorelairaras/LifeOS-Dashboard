# LIFE-WEEK-001 — Calendar (month, week, day)

**Feature ID:** LIFE-WEEK-001
**Version:** v0.2.1
**Date:** 2026-12-10
**Owner:** Rory
**Author:** Claude
**Status:** Built, for owner validation
**Standard:** Owner's Standard Confluence functional specification (section order)

---

## Product Overview

LifeOS keeps dates in several modules. The owner chose the week planner from the feature backlog, then asked for a calendar "to properly organize my monthly to weekly to daily". One calendar with three views is built from data that already exists, with nothing new to keep up.

## Objective

Plan at three levels in one place: the month at a glance, the week in detail, and one day in full. Each shows what is due, who to follow up with, which habits are done and what you ate.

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
| FR-WEEK-01 | Route `/dashboard/calendar` with `view` (month, week or day) and `date` (YYYY-MM-DD) in the address, shown as "Calendar" in the sidebar under Today and in Ctrl+K search. Always shown, like Today. The old `/dashboard/week` address redirects to the week view. A missing or impossible date means today; an unknown view means week. |
| FR-WEEK-02 | Month, Week and Day tabs. Previous and next buttons move by the unit shown; Today jumps back and is disabled when today is already shown. Today is marked in every view. View and date live in the address, so Back works. |
| FR-WEEK-10 | Month view: whole Monday-to-Sunday weeks covering the month; days outside it dimmed. Each day names its first three tasks and follow-ups ("+N more" after that) and a meal count; on phones, dots instead. Each day is a button that opens the day view; its name reads the date and counts. |
| FR-WEEK-11 | Day view: one day in full, with everything the week column offers. |
| FR-WEEK-03 | Each day lists tasks due that day (from Tasks `dueDate`). Ticking one marks it done (or back to to-do), with Undo. Done tasks stay listed, struck through. |
| FR-WEEK-04 | Each day lists job follow-ups (Job Tracker `followUpDate`) for applications that are still open (not offer, rejected or closed). |
| FR-WEEK-05 | Each day shows every habit as a check button. Days up to today can be ticked; future days are read-only. |
| FR-WEEK-06 | Each day lists the meals logged (Food meal log). |
| FR-WEEK-07 | Each day has an "Add a task" field; Enter adds a to-do task due that day, with Undo. |
| FR-WEEK-08 | When the range shown contains today, an Overdue strip lists unfinished tasks due before the range. |
| FR-WEEK-09 | A summary line counts the range: tasks done of due, habit check-ins of possible, follow-ups, meals. In month view it counts the month's own days only. |

Out of scope: events with times, recurring events, dragging items between days, time-of-day scheduling, external calendars (no server; DEC-030), projects (they have no dates).

## Business Rules

- Weeks start on Monday (ISO 8601 week).
- All dates are local calendar dates (YYYY-MM-DD), never UTC, so "today" is right in every time zone.
- Undated tasks are not shown.
- Habit check-ins possible = number of habits × days up to and including today in the range counted.
- The range counted is the week or day shown; in month view it is the month's own days, not the padding days from the weeks either side.
- Month steps keep the day of the month, clamped to shorter months (31 Jan + 1 month = 28 Feb), so switching back to week or day view stays near where you were.
- Overdue starts before the first day on screen, so a task on a padding day is not listed twice.
- Undo after adding a task only removes it while it is unchanged; a later tick or edit is kept.
- After opening a day from the month grid, or pressing Today, focus moves to the view so keyboard users stay in place (WCAG 2.4.3).
- Task rows and habit buttons are at least 24 px tall (WCAG 2.2, 2.5.8). On phones the month marks differ by shape as well as colour, with a legend (WCAG 1.4.1).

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
| FR-WEEK-01 dates, FR-WEEK-10 grid, FR-WEEK-11 | TC-WK-009..014 (unit; TC-WK-013 month counting, TC-WK-014 daylight saving in Europe/London) |
| FR-WEEK-10, FR-WEEK-11, Back, focus | TC-WK-E04, TC-WK-E05 |
| FR-WEEK-07 Undo guard | TC-WK-E06 |
| FR-WEEK-03, FR-WEEK-07 | TC-WK-E01 |
| FR-WEEK-02 navigation, FR-WEEK-05 | TC-WK-E02 |
| FR-WEEK-01 wiring and redirect | TC-WK-E03 |

## Standards readiness

- ISO 27001 / SOC 2 / DPTM: reads only data already stored in the browser; nothing new stored except tasks the user adds.
- ISO 8601: Monday-start weeks and YYYY-MM-DD dates.
- WCAG 2.1 AA: each day is a labelled region; checkboxes and buttons have names; colours come from the tested theme palette.
- ISO 9001: requirement IDs mapped to tests; independent review before merge.

## Version History

| Version | Date | Change |
|---|---|---|
| v0.2.1 | 2026-12-10 | Independent review fixes: business rules for the counted range, month steps, overdue, Undo guard, focus and target sizes; tests TC-WK-013, 014, E06. Known limit: at tablet width (768 px) month cells show only a few characters of each name. |
| v0.2.0 | 2026-12-10 | Became the Calendar: month, week and day views, address holds view and date, old week address redirects (FR-WEEK-01, 02, 08, 09 changed; FR-WEEK-10, 11 added). Owner asked for monthly to weekly to daily planning. |
| v0.1.0 | 2026-12-10 | Created. Owner picked the week planner from the feature backlog. |
