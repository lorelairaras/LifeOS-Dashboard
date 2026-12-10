# LIFE-INBOX-001 — Quick Capture

**Feature ID:** LIFE-INBOX-001
**Version:** v0.1.0
**Date:** 2026-12-10
**Owner:** Rory
**Author:** Claude
**Status:** Draft, built for owner validation
**Standard:** Owner's Standard Confluence functional specification (section order, short form)

---

## Overview

Quick capture lets the user write something down from anywhere in the dashboard in two keystrokes and sort it later. It is step one of the plan's capture, triage, organize, execute and review workflow.

## Objective

Nothing the user thinks of is lost because opening the right module takes too long.

## Success Metrics

| Metric | Target |
|---|---|
| Keystrokes from any dashboard page to a saved task | Alt+C, type, Enter |
| Captures lost | None: every capture is saved at once in the browser |

## Target Users

The workspace owner.

## Scope

In scope: a capture dialog; three kinds (Task, Note, Idea); Undo.
Out of scope (later, roadmap R3): an inbox triage view, follow-up reminders with dates, capture from outside the browser.

## User Flow

1. The user presses Alt+C (Option+C on a Mac), selects **Quick capture** in the sidebar, or runs it from Ctrl+K.
2. The system opens the dialog with the text field focused and **Task** selected.
3. The user types. The first line is the title; Shift+Enter adds more lines.
4. The user presses Enter or selects **Save**.
5. The system saves, closes the dialog and shows a toast with Undo.

## Features and Functional Behavior

| Kind | The system saves |
|---|---|
| Task | A task in Tasks: To do, Medium priority, General category; extra lines become its notes |
| Note | A page under the top-level page **Inbox** (created on first use); extra lines become its text |
| Idea | Same as Note, tagged `idea` |

## System Constraints and Business Rules

- Save stays disabled while the text is empty or only spaces.
- Alt+C does nothing while another dialog is open.
- Alt+C uses the physical C key, so it works on Mac keyboards where Option+C types a character.

## Requirements

**Scenario: capture a task**
Given any dashboard page
When the user presses Alt+C, types a title and presses Enter
Then a To do task with that title appears in Tasks and the toast reads "Captured as a task".

**Scenario: capture an idea**
When the user selects Idea, types two lines and saves
Then a page titled with the first line, tagged `idea`, appears under Inbox with the second line as its text.

**Scenario: undo**
When the user selects Undo on the toast
Then the captured task or page is removed.

## Edge Cases and Observations

- If the user renames the Inbox page, the next note creates a new Inbox page.
- Captures made on one device stay on that device (frontend only, DEC-030).

## Test Traceability

| Requirement | Tests |
|---|---|
| Capture a task | TC-QC-001 |
| Capture an idea | TC-QC-002 |
| Undo | TC-QC-001, TC-QC-003 |

## Version History

| Version | Date | Change |
|---|---|---|
| v0.1.0 | 2026-12-10 | Created for roadmap R2 (connected workspace, part 1). |
