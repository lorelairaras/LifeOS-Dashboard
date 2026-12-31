# LIFE-SAVE-001 — Saving Your Work

**Feature ID:** LIFE-SAVE-001
**Version:** v0.1.1
**Date:** 2027-01-01
**Owner:** Rory
**Author:** Claude
**Status:** Built, for owner validation
**Standard:** Same section order as the other feature specs

---

## Product Overview

LifeOS keeps everything in the browser. If it was open in two tabs, one tab could replace what the other had saved. Words typed just before a page was deleted, or while storage was full, could also be lost. This feature closes those gaps.

## Objective

LifeOS never loses the owner's work without saying so and offering it back.

## Scope

| ID | Requirement |
|---|---|
| FR-SAVE-01 | Every save starts from the newest stored list, so changes made in another tab are kept. |
| FR-SAVE-02 | Saving an edited record writes only the fields that were edited. |
| FR-SAVE-03 | If the same field or page was changed in two tabs, the last save wins. A message offers the other version and stays until the owner closes it. Taking the other version can be undone. |
| FR-SAVE-04 | An open page shows text saved by another tab when nothing typed here is waiting to be saved. The cursor stays in place, and Ctrl+Z takes back only what was typed here (see Known limits). |
| FR-SAVE-05 | Undo never removes anything typed after the save it undoes. If the value has changed since, Undo is refused and says why. |
| FR-SAVE-06 | Deleting a page first saves what was just typed, so Undo brings all of it back. |
| FR-SAVE-07 | If an open record or page is deleted in another tab, the typed text stays on screen with a notice. A page can be restored with that text, also just after leaving it. |
| FR-SAVE-08 | If the browser refuses to save, LifeOS says "Not stored yet", keeps the change in the tab, includes it in the backup file, tries again every 10 seconds, and warns before the tab closes. |
| FR-SAVE-09 | A change that was refused earlier never replaces a newer save. It is combined field by field, and the message offers it where both changed the same field. |

Out of scope: use on several devices, keeping a history of versions, and combining two edits of the same paragraph.

## Known limits

- If two tabs save the same list within the same few thousandths of a second, one save can still be lost. Browser storage has no lock to prevent it.
- Changes that could not be stored exist only in the open tab. Closing it after the warning loses them.
- If one tab adds a paragraph and another tab writes inside it, Ctrl+Z in the first tab removes the whole paragraph. Ctrl+Y brings it back.
- A sub-page restored after its parent was deleted goes to the top level.
- Undo messages for ordinary saves still close after 6 seconds.

## Test Traceability

| Requirement | Tests |
|---|---|
| FR-SAVE-01, 02 | TC-SAVE-U01 to U07, TC-SAVE-E01 to E14, E21, E24 |
| FR-SAVE-03, 05 | TC-SAVE-E15, E20, E26 to E28, E32, E36, E38 to E40 |
| FR-SAVE-04 | TC-SAVE-E03, E18, E19, E25, E35 |
| FR-SAVE-06, 07 | TC-SAVE-E06, E16, E17, E29, E33, E34, E37 |
| FR-SAVE-08, 09 | TC-SAVE-U08 to U12, E22, E23, E30, E31 |

## Standards readiness

| Standard | Effect |
|---|---|
| ISO 27001 A.8.13 (backup) | The backup file includes changes not stored yet. Backups can be protected with a password (LIFE-BACKUP-001) |
| SOC 2 processing integrity | Edits are stored complete, or the owner is told |
| ISO 9001 8.3 | Requirements mapped to tests, and separate reviews before merge |
| DPTM | No new data is collected and nothing leaves the browser |
| WCAG 2.2 AA | Notices use alert and status roles. Messages that offer work back have no time limit (2.2.1) |

This specification, the test log and the bug log can be generated without approval. The owner approves the scope and the choice that the last save wins.

## Changelog

| Version | Date | Change |
|---|---|---|
| v0.1.1 | 2027-01-01 | Backups can be protected with a password. |
| v0.1.0 | 2026-12-31 | Created. |
