# Pages and Block Editor — Design (Slice 2)

**Version:** v0.1.0
**Date:** 2026-12-10
**Author:** Rory (drafted by Claude)
**Status:** Approved (owner chose "A: pages replace Notes" and storage option 1; build authorised to proceed autonomously)
**Builds on:** `notion-workspace-design_v0.1.0.md` (slice 1)

---

## 1. Intent

Make LifeOS feel like a real Notion-style workspace: pages that nest inside pages, written in a
block editor, in one place to write. Notes were a flat list of plain text; they become pages.

## 2. Goals, non-goals, anti-goals

| ID | Goal |
|---|---|
| G-PG-01 | Create, rename, nest, open and delete pages; deleting a parent deletes its sub-pages (with a confirm that says how many). |
| G-PG-02 | Write in a block editor: headings, lists, to-dos, quotes, code, tables via `/`. |
| G-PG-03 | Writing survives a reload in demo mode (browser storage) and in Supabase mode. |
| G-PG-04 | Find pages: sidebar tree, all-pages list with search (title, text, tags) and tag filter, and Ctrl/⌘K. |
| G-PG-05 | Export any page as Markdown (MVP list item). |
| G-PG-06 | Existing notes carry over with no data loss. |

**Non-goals (this slice):** drag-to-reorder or move pages, real-time collaboration, sharing/public
pages, page templates, databases inside pages, image upload.
**Anti-goals:** paid editor add-ons (BlockNote XL packages are GPL/commercial), a second UI library
just for the editor, losing a note's text during migration.

## 3. Approaches considered

| | Approach | Trade-off | Decision |
|---|---|---|---|
| 1 | New `pages` table (`parent_id`, JSON blocks), notes copied in; `notes` kept as backup | One more table, one-off copy | **Chosen** |
| 2 | Alter `notes` in place (add parent, text → JSON) | Rewrites the only copy; no fallback | Rejected |
| 3 | Store Markdown instead of JSON | Loses colours, toggles, nesting on every save | Rejected |

Editor: **BlockNote 0.57 (MPL-2.0)** with the **Ariakit** UI, themed with LifeOS tokens.
The shadcn UI needs Tailwind 4 (we use 3); the Mantine UI adds a second UI library.

## 4. Design

- **Data:** `Page { id, parentId, title, icon, content (blocks|null), contentMd, tags, position, createdAt, updatedAt }`.
  Migrated notes have `content: null` and their text in `contentMd`; the editor converts it to
  blocks on first open and saves blocks from then on.
- **Store:** one `PagesProvider` at the dashboard layout, shared by the sidebar tree, list,
  page view and search. Optimistic updates; Supabase errors roll back (create/delete) or show a
  message (update). Demo mode saves to `localStorage['lifeos-demo-pages-v1']`.
- **Routes:** `/dashboard/pages` (all pages), `/dashboard/pages/:pageId` (page),
  `/dashboard/vault` redirects to `/dashboard/pages`.
- **Page view:** breadcrumb, Export, Delete, icon picker, serif title (Enter jumps to the body),
  tags, editor (lazy-loaded), sub-pages list with "Add a sub-page". Title and body autosave
  (400 ms / 500 ms after typing stops, and on leaving the page).
- **Database:** `supabase/migrations/003_pages.sql`: RLS per user; a sub-page may only sit
  under the same user's page; `ON DELETE CASCADE` for sub-pages; idempotent copy from `notes`.

## 5. Acceptance criteria

| ID | Criterion | Test |
|---|---|---|
| AC-PG-01 | New page → title + text → reload → both still there (demo) | TC-PG-E02 |
| AC-PG-02 | Sub-page shows in breadcrumb, parent's sub-page list and sidebar tree | TC-PG-E09, E14 |
| AC-PG-03 | Deleting a parent removes its sub-pages; confirm names the count | TC-PG-E10, TC-PG-009 |
| AC-PG-04 | Search finds body text; tag filter narrows | TC-PG-E03, E04, TC-PG-007 |
| AC-PG-05 | Export downloads `<title>.md` with the title as `#` heading | TC-PG-E11 |
| AC-PG-06 | Old notes open as editable text; `/dashboard/vault` still works | TC-PG-E08, E07 |
| AC-PG-07 | No horizontal page scroll at 390px | TC-RESP-23B Pages |

## 6. Standards-readiness check

| Area | Note | Standard |
|---|---|---|
| Access control | RLS on `pages`; parent ownership enforced on insert/update | ISO 27001 A.8.3, SOC 2 CC6.1 |
| Data integrity / backup | `notes` kept untouched; copy is idempotent | ISO 27001 A.8.13, SOC 2 A1.2 |
| Personal data | Demo pages stay in the visitor's browser only; nothing sent to third parties | PDPA / DPTM (data minimisation) |
| Change control | Tests mapped to acceptance criteria; QA log updated | ISO 9001 8.5.6 |
| Retention | Deleting a page is permanent (no trash yet) — **flag:** add a 30-day trash before handling real customer data | SOC 2 C1.2 |

## 7. Left to the builder

Icon set (16 emoji), list sort (last edited first), debounce timings, and where the "Pages"
group sits in the sidebar (directly under Today).

---

## Changelog

| Version | Date | Change |
|---|---|---|
| v0.1.0 | 2026-12-10 | Created: slice 2 design for nested pages and BlockNote editor. |
