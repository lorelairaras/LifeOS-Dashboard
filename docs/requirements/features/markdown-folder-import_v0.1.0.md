# LIFE-IMPORT-001 — Markdown Folder Import

**Feature ID:** LIFE-IMPORT-001
**Version:** v0.1.0
**Date:** 2026-12-10
**Owner:** Rory
**Author:** Claude
**Status:** Draft, built for owner validation
**Standard:** Owner's Standard Confluence functional specification (section order)

---

## Product Overview

LifeOS Pages is a nested knowledge workspace that saves in the browser. The owner keeps a Personal Knowledge System as a folder of Markdown files (an Obsidian vault).

## Overview

The system imports a folder of Markdown files into Pages. Folders become parent pages, files become pages, and links between files become links between pages. The import happens entirely in the browser: no file is uploaded or sent anywhere.

## Objective

Bring the owner's existing knowledge system into LifeOS in one step, keep its structure and links, and let the owner preview, confirm and undo the import.

## Success Metrics

| Metric | Target |
|---|---|
| Files imported from a valid folder | 100% of `.md` files within limits |
| Links between imported files that resolve to pages | 100% of links whose target file was imported |
| Data sent off the device | None |

## Target Users

### Primary Users

The workspace owner, importing their own notes.

### Secondary Users

Not specified. LifeOS has one user per browser.

## Scope

### Functional Scope Summary

In scope: choosing a folder, preview (dry run), confirm, import, undo, replacing an earlier import of the same folder.
Out of scope: ZIP files, images and attachments, Obsidian wikilinks (`[[...]]`) and frontmatter (none exist in the owner's vault, inventoried 2026-12-10), export back to a folder (single-page Markdown export already exists), sync.

## Domain Model

| Source | Becomes |
|---|---|
| The chosen folder | One root page, titled with the folder name, tagged `imported` |
| A sub-folder | A page under its parent, titled with the folder name without a leading number and dash (`03 — Career Development` becomes `Career Development`) |
| `README.md` inside a folder | The content of that folder's page |
| Any other `.md` file | A page under its folder's page, titled with the file name without `.md` |
| Sort order | Pages keep the folder's alphabetical order, so numbered folders stay in order |

## User Flow

1. The user opens Pages and selects **Import folder**.
2. The system opens the import dialog and explains that files stay on this device.
3. The user chooses a folder.
4. The system reads the Markdown files and shows a preview: pages to create, folders, links found and resolved, files skipped and why, total size, and whether the result fits in browser storage.
5. If the folder was imported before, the preview says so and offers **Replace the earlier import** (default off).
6. The user selects **Import N pages**.
7. The system creates the pages, closes the dialog, opens the root page and shows a toast with Undo.

## Features and Functional Behavior

- The system reads files with the browser File API only. Nothing is uploaded.
- The system skips hidden folders (names starting with `.`, such as `.obsidian` and `.trash`) and every file that is not `.md`.
- The system rewrites relative Markdown links to other imported `.md` files (URL-encoded or not, with `./` and `../`) into links to the matching LifeOS page. Links to web addresses stay unchanged. Links to files that were not imported stay as written and are counted as unresolved in the preview.
- The system stores each page's Markdown as `contentMd`. The editor turns it into blocks when the page is first opened, and keeps it as Markdown until the user edits it.
- Undo removes every page the import created. When the import replaced an earlier one, Undo also restores the earlier pages.

## Permissions Model

Not applicable: LifeOS has no accounts. Whoever uses the browser profile owns the data.

## System Constraints and Business Rules

| Rule | Value | Reason |
|---|---|---|
| Largest single file | 1 MB | Keeps one page usable in the editor |
| Largest total import | 3 MB of text | Browser storage holds about 5 MB for all of LifeOS |
| Most files | 1,000 | Keeps the sidebar tree usable |
| Storage check | The preview blocks the import when existing data plus the import would exceed about 4.5 MB | Prevents a half-saved import |
| Privacy | No network request is made during import | Owner's private data rule (roadmap v0.2.0, section 5) |

## Requirements

### 1. Choose a folder

**Scenario: choose a valid folder**
Given the import dialog is open
When the user chooses a folder with Markdown files
Then the system shows the preview with page, folder, link and skipped counts.

**Scenario: folder has no Markdown files**
Given the user chooses a folder with no `.md` files
Then the system shows "No Markdown files found in this folder" and the Import button stays disabled.

### 2. Preview before import

**Scenario: files over the limits**
Given a file is larger than 1 MB, or the total is over 3 MB, or there are more than 1,000 files
Then the preview lists what is too large and the Import button stays disabled for limits on the total; single large files are skipped and listed.

### 3. Import

**Scenario: import succeeds**
When the user selects Import
Then the system creates one root page, one page per folder and file, opens the root page and shows "Imported N pages" with Undo.

### 4. Links

**Scenario: relative link between files**
Given file A links to `../04%20%E2%80%94%20Learning%20Academy/Plan.md` and that file was imported
Then A's page links to the Plan page inside LifeOS.

### 5. Undo and replace

**Scenario: undo**
When the user selects Undo on the toast
Then every imported page is removed, and pages replaced by the import come back.

**Scenario: replace an earlier import**
Given a root page tagged `imported` with the same title exists
When the user ticks Replace and imports
Then the earlier root page and its sub-pages are removed and the new import takes their place.

## Edge Cases and Observations

- Two files that become the same title in one folder are both imported; titles may repeat.
- A folder that holds only skipped files is not created.
- Browsers without folder selection (some mobile browsers) can choose multiple `.md` files instead; they are imported flat under the root page.
- The vault's `Original archive - read only` folder is imported like any other folder; the owner can delete it after import.

## Future Enhancements

- ZIP import (needs an archive library; check its size and licence first).
- Importing images as attachments.
- Export of a whole page tree back to a Markdown folder.

## Test Traceability

| Requirement | Tests |
|---|---|
| 1, 2 | TC-IM-001..006 (unit, `markdownImport.test.ts`) |
| 3, 4 | TC-IM-007..009 (unit), TC-IM-E01 (e2e) |
| 5 | TC-IM-E02 (e2e) |

All tests use synthetic fixtures. The owner's vault is never used in tests.

## Version History

| Version | Date | Change |
|---|---|---|
| v0.1.0 | 2026-12-10 | Created from the expansion plan's import workflow, adapted for a browser-only app. |
