# LifeOS Audit

**Version:** v0.1.3
**Date:** 2027-01-01
**Owner:** Rory
**Author:** Claude
**Status:** Draft, awaiting owner review
**Basis:** Source code, documents, automated tests and the live site on 2026-12-28. Statements marked "read only" come from reading code and were not tried by hand.

---

## 1. Summary

LifeOS is a working product with good test coverage. The main gaps are private data handling (backups were readable text until 2027-01-01), one unsafe optional AI design, an out-of-date runtime, and documents that still describe a database that was removed.

| Area | State |
|---|---|
| Core workflows: Home, Today, tasks, calendar, notes, projects, jobs | Implemented and tested |
| Goals | Built in this phase |
| Learning, product registry | Missing |
| Security | No known exposure; one design to change (SEC-A1) |
| Accessibility | Automated checks pass; no screen reader check by a person |

## 2. Implemented

| Module | Tested by |
|---|---|
| Home, Today, Calendar, Weekly Review, Habits | Unit and browser tests |
| Pages (nested, block editor, templates, Markdown import and export) | Unit and browser tests |
| Tasks, Projects, Jobs, Prompts, Budget | Unit and browser tests |
| Food, Music, Watch & Read, Library | Unit and browser tests |
| Goals | Unit and browser tests (LIFE-GOALS-001) |
| Quick capture, search, side panel, split view, saved filters, themes, density | Unit and browser tests |
| Backup, restore, blank workspace, reset | Unit and browser tests |

Results are in `qa/qa-execution-log_v0.48.0.md`. The live site was opened in a browser on 2026-12-28 and Home loaded with no console errors.

## 3. Partial or placeholder

| Item | State |
|---|---|
| AI Assistant | Hidden page with no function (HD-004) |
| "Improve with AI" on prompts | Removed. See SEC-A1 |
| Links between records | Goals link to tasks and projects. Pages and jobs do not link yet (R3) |

## 4. Missing, against the owner's list

| Wanted | State |
|---|---|
| Learning | Missing (R4) |
| Career hub beyond job tracking | Missing (R4) |
| Product registry | Missing |
| Journal and mood, subscriptions, routines, life admin | Missing (R6) |
| Wardrobe, beauty, home, travel | Missing; not planned until the core is in daily use |
| Install and offline use | Missing (BL-01) |

## 5. Defects

| ID | Problem | Severity | State |
|---|---|---|---|
| BUG-GOAL-01 | A late Undo cleared unsaved typing in another record (Tasks, Jobs, Projects too) | Medium | Fixed |
| BUG-GOAL-02 | Restoring an older backup removed newer lists without naming them | Medium | Fixed |
| AUD-01 | In Tasks, Jobs and Projects, saving an open form overwrites every field, so an edit made in another tab can be lost | Medium | Fixed: all four side panels save only edited fields |
| AUD-06 | Prompts, Budget, Food, Library and the Music, Watch and Read forms still save the whole record, so an edit made in another tab can be lost | Low | Fixed: every form saves only edited fields (LIFE-SAVE-001) |
| AUD-07 | Undo after a side-panel save restarts the form, so anything typed since that save is lost | Low | Fixed: Undo keeps later typing |
| AUD-02 | Deleting a page while typing can drop the last moments of text from Undo | Low | Fixed: typing is saved before the page is deleted |
| AUD-08 | Two open tabs could replace each other's saved lists, pages, tags, daily notes and habit ticks | High | Fixed (LIFE-SAVE-001) |
| AUD-09 | A save refused by a full browser was announced as saved and left out of the backup | Medium | Fixed (LIFE-SAVE-001) |
| AUD-03 | The calendar test TC-WK-E02 was unreliable under load | Low | Watch; passed in this phase |

## 6. Duplicates and leftovers

| Item | Suggestion |
|---|---|
| `src/hooks/useFlavorNames.ts` (nothing imports it) | Delete |
| `AIAssistantPage.tsx` (no route) | Delete, or keep until BL-09 is decided |
| `src/data/mockData.ts` lists Supabase as part of the sample LifeOS project | Correct the sample |
| Landing page says "seven modules" | Update when the owner decides what to show publicly |

## 7. Technical debt

| ID | Item | Risk |
|---|---|---|
| ENG-01 | Fixed: CI and deploy moved from Node 20 (end of life April 2026) to Node 24 | None |
| AUD-04 | `data-model_v0.2.0.md` and `system-architecture_v0.1.0.md` were written before the app became frontend only | Misleads readers and auditors |
| AUD-05 | Browser storage holds about 5 MB per site. There is no warning before it fills. Since LIFE-SAVE-001 a refused change is kept in the open tab, included in the backup and stored when there is room | Lost edits if the tab is closed after its warning |

## 8. Security and privacy

| ID | Finding | Severity | Action |
|---|---|---|---|
| SEC-A1 | The optional AI code reads its key from `VITE_AI_API_KEY`. Vite copies such values into the public JavaScript, so setting it for a published build would expose the key. **No key is set in the build workflows today, so nothing is exposed.** The off-state message tells users to set it | High if ever used | Fixed: the feature and its key path were removed (owner decision, 2026-12-28). TC-SEC-001 fails if such code returns |
| SEC-A2 | Backups are readable text | Medium | Fixed 2027-01-01: a password can be set (LIFE-BACKUP-001) |
| SEC-A3 | No Content Security Policy | Low | Add one with a `<meta>` tag; GitHub Pages cannot set headers |
| SEC-A4 | The privacy notes described Supabase accounts that no longer exist | Medium | Fixed: `security/privacy-and-data-notes_v1.0.0.md` |

No tracked secrets were found by pattern search. `npm audit` reports 0 problems.

## 9. Accessibility

Automated WCAG checks (axe) cover every main page, including Goals. Owed: a screen reader pass by a person, and Firefox and WebKit runs.

## 10. Data migration

Each list has its own versioned storage key, and damaged rows get safe defaults when read. New modules start empty for existing users, so adding Goals needs no migration. A change to an existing record type will need a written upgrade step; none exists yet.

## 11. Prioritized improvements

| Order | Item | Why |
|---|---|---|
| Done | SEC-A1: remove the browser AI key path | Prevents a costly mistake; small |
| Done | ENG-01: move to a supported Node version | Security updates; small |
| Done | AUD-01: save only edited fields in every side panel | Prevents lost edits; the code already exists |
| Done | AUD-02, AUD-06 to AUD-09: faults that lost work | Trust in the app; needed before daily use |
| Done | BL-03: password-protected backup | Needed before real personal data is backed up to a cloud folder |
| 5 | Learning, then product registry | Core workflows still missing |
| 6 | AUD-04: rewrite the data model and architecture documents | Accuracy |

## 12. Standards readiness

| Standard | Would need rework | Reference |
|---|---|---|
| ISO 27001 | A written rule on when backups need a password and how it is kept | A.8.13, A.8.24 |
| SOC 2 | Change control: merges to `main` happen without a second human approver | CC8.1 |
| DPTM | A retention choice for backup files | Purpose and retention principles |
| ISO 9001 | Out-of-date documents (AUD-04) | 7.5 |

## 13. Documents: standards and approval

| Document | Standard followed | Can be generated without approval? |
|---|---|---|
| QA log, bug log, document index | ISO 9001 7.5 | Yes |
| Data model and architecture rewrite | ISO/IEC/IEEE 42010 structure | Yes, from the code; owner reads after |
| Privacy notes | ISO 27001 A.5.34, DPTM | Draft yes; owner approves |
| Feature specs | Existing LifeOS template, WCAG 2.2 | Draft yes; owner approves scope |
| Import review rules | DPTM, ISO 27001 A.5.12 | No; owner decides what must never be stored |

## Changelog

| Version | Date | Change |
|---|---|---|
| v0.1.3 | 2027-01-01 | SEC-A2 fixed: backups can be protected with a password. |
| v0.1.2 | 2026-12-31 | AUD-02, AUD-06 and AUD-07 fixed. Added and fixed AUD-08 and AUD-09. AUD-05 updated. |
| v0.1.1 | 2026-12-28 | SEC-A1, ENG-01 and AUD-01 fixed. Added AUD-06 (whole-record saves in the remaining forms) and AUD-07 (Undo restarts the form). |
| v0.1.0 | 2026-12-28 | First audit. |
