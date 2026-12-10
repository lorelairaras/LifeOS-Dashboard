# Notion-style Workspace UI — Design Spec

**Version:** v0.1.0
**Date:** 2026-12-10
**Author:** Rory (direction) · drafted with Claude
**Status:** Approved direction, in build on `feat/notion-workspace-ui`

---

## 1. Intent

LifeOS should feel like a calm, personal workspace you open every day, in the spirit of Notion, and not like a neon demo. This first slice changes the **look and the way data is viewed**. It does not change what data exists. Nested pages and the block editor come in the next slice (approach A, "grow in place").

## 2. Goals, non-goals, anti-goals

| Type | Item |
|---|---|
| Goal | G-01 One warm, minimal visual system across every dashboard page |
| Goal | G-02 Light theme by default, plus an Ink-based dark theme, switchable and remembered |
| Goal | G-03 Notion-like shell: quiet sidebar with collapsible groups, page icon + serif title |
| Goal | G-04 Table and Board views for Tasks, Jobs and Projects |
| Goal | G-05 Fix GitHub Pages deep links returning HTTP 404 |
| Non-goal | Nested pages, block editor, templates, Markdown export (next slice) |
| Non-goal | Changing data models, Supabase schema or auth |
| Anti-goal | A Notion clone: no copied Notion assets, icons or exact layouts |
| Anti-goal | Lowering accessibility: every text token must pass WCAG 2.1 AA (4.5:1) |

## 3. Design tokens

The source of truth is `src/styles/palette.ts`. A Tailwind plugin turns it into CSS variables, and `palette.test.ts` checks contrast.

| Token | Light | Dark | Role |
|---|---|---|---|
| bg | `#FAF9F6` Paper | `#1C201C` | Page ground |
| sidebar | `#F3F2EE` | `#222722` | Sidebar, inputs |
| card | `#FFFFFF` | `#272C27` | Raised surfaces |
| hover | `#EDEFE8` (Mist-tint) | `#2E352E` | Hover and selection fill |
| mist | `#DFE7D8` Mist | `#34402F` | Accent tint, active nav |
| line | `#E6E4DE` | `#343A34` | Borders and dividers |
| ink | `#30362F` Ink | `#ECEEE8` | Primary text |
| sec | `#5A6157` | `#B6BCB1` | Secondary text |
| muted | `#646B61` | `#9AA195` | Muted text (AA-safe) |
| accent | `#56684F` Sage, deepened for AA | `#A3B999` | Buttons, active state, links |
| on-accent | `#FFFFFF` | `#1C201C` | Text on accent |
| rose | `#825E6C` (Rose, deepened for text) | `#D1B4C0` | Tags, "urgent" |
| dusk | `#51667A` | `#A3B7CA` | Info, "in progress" |
| ochre | `#80602A` | `#DBB574` | Warnings, due soon |
| ok / bad | `#3F6B46` / `#A2433F` | `#93C69E` / `#E8968F` | Success / error |

Your palette values (`#63765D` Sage, `#B49BA5` Rose) are kept as tints. They are deepened only where they're used as text, so they pass 4.5:1.

**Type:** Newsreader (serif, page titles and the brand), Geist (UI and body), JetBrains Mono (prompt and code text only). All three are self-hosted through Fontsource, so there are no Google Fonts requests.

**Shape:** radius 6px for controls and 8px for panels. No glow, glass, grids or ambient animation.

## 4. Layout

```
┌ Sidebar (240px, collapsible on mobile) ┬ Main ────────────────────────────┐
│ LifeOS workspace switcher               │ [icon]                           │
│ Search  ⌘K                              │ Page title (serif, 40px)         │
│ Home · Today                            │ One-line description             │
│ ▾ Work   Tasks / Prompts / Projects     │ ▦ Table  ▥ Board   Filter  [New] │
│ ▾ Life   Budget / Job tracker           │ ───────────────────────────────  │
│ ▾ Reflect Weekly review / Habits        │ rows or board columns            │
│ ▾ More   AI assistant / Notes           │                                  │
│ ─ Settings · Theme · View portfolio     │                                  │
└─────────────────────────────────────────┴──────────────────────────────────┘
```

- Content is left-aligned, with a max width of 1100px for database pages and 760px for reading pages.
- Section labels are in sentence case, with no all-caps monospace labels.
- The Board view groups records by status. Each column shows a count and "+ New" adds a record in that column. Changing status still happens in the edit form; drag and drop is a later slice.

## 5. Approaches considered

| Approach | Trade-off | Decision |
|---|---|---|
| A. Grow in place (pages + editor + views, in slices) | Reuses 11 modules; most work overall, delivered in usable slices | **Chosen** (this spec is slice 1) |
| B. Full page-engine pivot | Most Notion-like; rewrites every module and its data | Rejected: months before it's usable again |
| C. Look only | Fastest; looks like Notion but doesn't work like it | Folded into A as slice 1 |

## 6. Builder's calls (made during build, open to change)

- C-01: Legacy token names (`ro.*`, `surface.*`, `text.*`, `accent`) are remapped to the new variables rather than renamed in 60+ files. This keeps the diff reviewable. Renaming can happen later.
- C-02: The theme preference is stored in `localStorage` (`lifeos-theme`). No personal data is involved.
- C-03: The public portfolio inherits the palette. Its layout is not redesigned in this slice.
- C-04: Ambient bats and the 3D card tilt are removed from the dashboard.

## 7. Standards-readiness check

| Standard | Point | Status |
|---|---|---|
| WCAG 2.1 AA | Text contrast ≥ 4.5:1 for every text token in both themes | Enforced by unit test |
| ISO 27001 A.8.28 / SOC 2 CC8.1 | Change through branch + PR + CI, with independent review | Followed |
| DPTM / PDPA | Removing Google Fonts stops visitors' IPs from going to a third party | Improvement |
| ISO 9001 7.5 | This spec is versioned, with a changelog | Followed |

No rework risk found for ISO 9001, ISO 27001, DPTM or SOC 2.

## 8. Acceptance criteria

- AC-UI-01 Every dashboard page renders in both themes with no leftover pink or violet.
- AC-UI-02 The theme toggle persists across reloads, and there's no flash of the wrong theme.
- AC-UI-03 Tasks, Jobs and Projects each offer Table and Board views, and the choice is remembered per page.
- AC-UI-04 `npm run typecheck`, `npm run lint`, `npx vitest run` and `npm run build` all pass.
- AC-UI-05 No horizontal scroll at 320, 390, 768 and 1440 px.
- AC-UI-06 A deep link such as `/LifeOS-Dashboard/dashboard/tasks` returns HTTP 200 on GitHub Pages.

---

## Changelog

| Version | Date | Change |
|---|---|---|
| v0.1.0 | 2026-12-10 | Initial spec: tokens, type, layout, views, standards check |
