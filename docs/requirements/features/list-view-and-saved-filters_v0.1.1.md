# LIFE-VIEWS-001 — List View and Saved Filters

**Feature ID:** LIFE-VIEWS-001
**Version:** v0.1.1
**Date:** 2026-12-11
**Owner:** Rory
**Author:** Claude
**Status:** Built, for owner validation
**Standard:** Owner's Standard Confluence functional specification (section order)
**Source:** Design direction v0.1.1, item UX-04. Owner chose it as the next build.

---

## Product Overview

Tasks, Job Tracker and Projects each offer a table and a board. The filters are few (Tasks: status and priority; Jobs: status; Projects: none) and reset on every visit. There is no way to keep a combination you use often, such as "urgent work tasks".

## Objective

Scan records quickly in a plain list, filter them by what matters, and return to a useful combination in one click.

## Success Metrics

| Metric | Target |
|---|---|
| Steps to get back to a favourite combination of view and filters | One click |
| Filters kept between visits | Yes |
| Data sent off the device | None |

## Target Users

The workspace owner.

## Scope

| ID | Requirement |
|---|---|
| FR-VIEWS-01 | A third view, **List**, next to Table and Board on Tasks, Job Tracker and Projects. One line per record, in labelled groups, each line opens the record in the side panel (LIFE-PANEL-001). |
| FR-VIEWS-02 | List groups: Tasks by due date (Overdue, Today, Next 7 days, Later, No date, and "Done, earlier" for finished tasks whose date has passed, so they are never shown as overdue); Job Tracker and Projects by status, in their board order. Empty groups are hidden. |
| FR-VIEWS-03 | Filters. Tasks: search, status, priority, category. Job Tracker: search, status. Projects: search, status. Search matches the title (Tasks), company or role (Jobs), or name (Projects), ignoring case. Board view hides the status filter, since columns already group by status, and ignores it: a hidden filter is never applied, saved or compared. |
| FR-VIEWS-04 | The view and the filters in use are remembered per page between visits. "Clear filters" resets them; it shows beside the saved views whenever a filter is in use, and in the empty message when nothing matches. |
| FR-VIEWS-05 | Saved views: "Save view" stores the current view and filters under a name. Saved views show as buttons above the list; one click applies it. The button for the view in use is marked as selected. Each saved view can be deleted, with Undo. Undo puts the view back in its place, also after leaving the page, and says so when it cannot (its name is now taken or the list is full). Focus stays on a nearby control after saving, cancelling or deleting. |
| FR-VIEWS-06 | Names: 1 to 40 characters after trimming; a name already used on that page is refused with a message. At most 12 saved views per page. |
| FR-VIEWS-07 | Stored values that are missing, damaged or out of date (an unknown status, a wrong type) are ignored, so a bad entry never breaks the page. Two tabs share saved views without overwriting each other. |

Out of scope: sorting controls, custom columns, sharing views, saved views on other modules.

## Business Rules

- Preferences are stored in this browser only (`lifeos-filters-<page>`, `lifeos-saved-views-<page>`), like the rest of LifeOS (DEC-030).
- A saved view matches the current state only when the view and every filter are equal.
- "Next 7 days" means tomorrow through 7 days from today, in local dates.

## Test Traceability

| Requirement | Tests |
|---|---|
| FR-VIEWS-02 task grouping | TC-VIEWS-001, 002 (unit) |
| FR-VIEWS-03 Board ignores hidden status | TC-VIEWS-008 (unit), TC-VIEWS-E05 |
| FR-VIEWS-05 Undo rules and order | TC-VIEWS-009, 010 (unit) |
| FR-VIEWS-07 duplicate ids | TC-VIEWS-011 (unit) |
| FR-VIEWS-04, 05 Clear filters and focus | TC-VIEWS-E05 |
| FR-VIEWS-07 damaged storage in the browser | TC-VIEWS-E04 |
| FR-VIEWS-05..07 storage, names, matching | TC-VIEWS-003..007 (unit) |
| FR-VIEWS-01, 03, 04 on Tasks | TC-VIEWS-E01 |
| FR-VIEWS-05, 06 | TC-VIEWS-E02 |
| FR-VIEWS-01..03 on Job Tracker and Projects | TC-VIEWS-E03 |

## Standards readiness

- WCAG 2.2 AA: list groups are headed lists; saved view buttons use `aria-pressed`; the name field has a label and its error is announced; targets at least 24 px.
- ISO 27001 / SOC 2 / DPTM: preferences hold no personal data beyond what the user types as a view name; nothing leaves the browser.
- ISO 9001: requirement IDs mapped to tests; independent review before merge.

## Version History

| Version | Date | Change |
|---|---|---|
| v0.1.0 | 2026-12-10 | Created. |
| v0.1.1 | 2026-12-11 | After independent review: Board ignores the hidden status filter; Clear filters always reachable; Undo keeps the name and count rules and its place; focus kept; tabs share saved views. |
