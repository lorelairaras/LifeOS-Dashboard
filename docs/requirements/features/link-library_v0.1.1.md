# LIFE-LIB-001 — Link Library

**Feature ID:** LIFE-LIB-001
**Version:** v0.1.1
**Date:** 2026-12-10
**Owner:** Rory
**Author:** Claude
**Status:** Built, for owner validation
**Standard:** Owner's Standard Confluence functional specification (section order)

---

## Product Overview

The owner enjoys curated link indexes (for example fmhy.net, a large wiki of free sites and tools) and wants LifeOS to have a library of its own. LifeOS is frontend only (DEC-030), so the library is a personal bookmark collection saved in the browser.

## Objective

Keep the sites and tools you find in one searchable place, grouped your way, and bring in whole lists you already have without retyping them.

## Success Metrics

| Metric | Target |
|---|---|
| Time to find a saved link | One search box; results as you type |
| Importing a list of 100 Markdown links | One paste, one click |
| Data sent off the device | None; LifeOS never fetches the sites |

## Target Users

The workspace owner.

## Scope

In scope:

- **FR-LIB-01** Add, edit and delete links (delete has Undo). A link has a title, web address, short description, collection, tags, notes, a favourite star and a visited mark.
- **FR-LIB-02** Search across title, description, address, collection and tags.
- **FR-LIB-03** Filter by collection, and show favourites only.
- **FR-LIB-04** Links are grouped by collection, A–Z, with a count.
- **FR-LIB-05** Opening a link opens a new tab (`noopener noreferrer`) and marks it visited.
- **FR-LIB-06** **Paste a list:** paste Markdown or plain text; LifeOS finds every web link, shows a preview with counts, and adds them in one step with Undo.
- **FR-LIB-07** Only `http` and `https` addresses are accepted, everywhere.
- **FR-LIB-08** Backup, restore, search (Ctrl+K) and hiding the module in Settings work as for other modules.

Out of scope: fetching titles, icons or previews from the sites; checking whether links still work; syncing; sharing.

## Paste a list — parsing rules

| Input | Result |
|---|---|
| `* [Name](https://a.example) - What it is` | Title "Name", description "What it is" |
| `* [A](https://a.example) / [B](https://b.example) - Shared text` | Two links, the same description |
| `# Heading`, `## Heading`, `► Heading`, `▷ Heading` | Sets the collection for the links below (symbols removed) |
| A bare `https://…` address | Title is the site name (host without `www.`) |
| An address already in the library, or twice in the paste | Skipped and counted as a duplicate |
| `javascript:`, `data:`, relative links | Ignored |
| More than 2,000 links in one paste | Only the first 2,000 are added; the preview says so |
| A `> quote` line | The `>` is ignored; links on the line are kept. It never sets a collection |
| Addresses with (parentheses), `<a b>` forms, titles with [brackets] | Kept whole (one level of nesting) |
| A line longer than 4,000 characters | Skipped, so a huge paste never freezes the page |

The user can set one collection for the whole paste, which wins over headings.

## Content policy

The library holds what the owner chooses to save. Example links on first visit are free, legal resources only (open-source software and public-domain or open-access collections).

## Requirements (scenarios)

**Scenario: import a section of a curated list**
Given the user pastes three Markdown link lines under `▷ Fun Sites`
When they select Add 3 links
Then three links appear under the "Fun Sites" collection, and Undo removes all three.

**Scenario: find a saved tool**
Given 50 links
When the user types "pdf"
Then only links whose title, description, address, collection or tags mention "pdf" are shown.

## Test Traceability

| Requirement | Tests |
|---|---|
| FR-LIB-06, FR-LIB-07 parsing | TC-LIB-001..008, TC-LIB-010..014 (unit, `linkImport.test.ts`) |
| FR-LIB-01, FR-LIB-05 | TC-LIB-E01 |
| FR-LIB-06 with Undo | TC-LIB-E02 |
| FR-LIB-02, FR-LIB-03 | TC-LIB-E03 |
| FR-LIB-08 restore cleaning | TC-LIB-009 (unit, `demoStore.test.ts`) |

## Standards readiness

- ISO 27001 / SOC 2 / DPTM: links stay in the browser; only web addresses are made clickable and open without passing the page to the site (`noopener noreferrer`); nothing is fetched.
- ISO 9001: requirement IDs and tests; independent review before merge.

## Version History

| Version | Date | Change |
|---|---|---|
| v0.1.1 | 2026-12-10 | After independent review: headings never swallow addresses, blockquotes, parentheses and angle-bracket addresses, long-line cap, form refuses non-web schemes. |
| v0.1.0 | 2026-12-10 | Created. Owner asked for a library like curated link indexes. |
