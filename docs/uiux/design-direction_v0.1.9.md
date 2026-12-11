# Design Direction

**Version:** v0.1.9
**Date:** 2026-12-11
**Owner:** Rory
**Author:** Claude
**Status:** Draft for owner decision
**Source:** The owner's design research ("Advanced UI/UX & Creative Design Research"), checked against the app as built on 2026-12-10.

---

## 1. Purpose

The research proposes many ideas. This document states them in plain terms, checks each against what LifeOS already does, and orders what is left. It replaces promotional names with descriptive ones, so each feature is named for what it does.

## 2. Principles

| ID | Principle | What it means in practice |
|---|---|---|
| DP-01 | Useful first, decorative second | Every screen must work without animation, illustration or 3D. Visual extras are optional and can be turned off. |
| DP-02 | One set of records | A task, page or project exists once. Every view (list, board, calendar, map) shows the same record; editing it in one place changes it everywhere. |
| DP-03 | Plain names | Features are named for what they do: "Calendar", "Board", "Links map", not "Constellation" or "Sanctuary". |
| DP-04 | Small steps | Build a 2D version, use it, then decide whether a richer version is worth it. No 3D until a 2D version has proved useful. |
| DP-05 | Free and in the browser | No paid tools, no server, no account (DEC-030). New libraries only when the need is shown, one per job. |
| DP-06 | Accessible by default | WCAG 2.2 AA for core work: keyboard use, visible focus, contrast, labels, an alternative to every drag, reduced motion respected, no autoplay sound. |

## 3. Plain names

| Research name | Name in LifeOS | What it is |
|---|---|---|
| Workspace | Workspace | The current app: modules for daily work. |
| Canvas / Second Brain | Board | A free-form surface where existing records are placed as cards and linked. |
| Constellation / Knowledge graph | Links map | A diagram of how goals, projects, pages and skills link to each other. |
| Sanctuary | Focus mode | One task, a timer and a notes field, with the rest of the app hidden. |
| My Room / Explore | Illustrated home view (optional) | A picture of a room where each object opens a module. A different way into the same pages. |
| Archive | Collections | Shelves, Library and Food shown as covers or cards, with a searchable list beside them. |

## 4. Status against the research

Status: **Built** = in the app and tested; **Partial** = some of it exists; **Not started**.

### Everyday use (research tiers P0 and P1)

| ID | Item | Status | Notes |
|---|---|---|---|
| UX-01 | Search and commands (Ctrl+K) | Built | Opens modules, pages and quick actions. |
| UX-02 | Quick capture | Built | LIFE-INBOX-001. |
| UX-03 | Nested pages with a block editor | Built | Pages module, BlockNote editor. |
| UX-04 | Table, board and list views | Built | LIFE-VIEWS-001 v0.1.1: list view, search and filters, remembered filters and saved views on Tasks, Job Tracker and Projects. |
| UX-05 | Calendar view | Built | LIFE-WEEK-001 v0.2.0: month, week, day. |
| UX-06 | Undo | Built | Toasts with Undo across modules; guarded so an old Undo cannot overwrite a newer change. |
| UX-07 | Drag and drop with a keyboard alternative | Built | LIFE-A11Y-001: board cards move by drag or by the handle's "Move to" list (keyboard, screen reader, single tap; WCAG 2.5.7). Page reordering by drag is not built. |
| UX-08 | Colour themes | Built | Light and dark, five colour themes (Sage, Ocean, Plum, Ember, Graphite), contrast-tested. |
| UX-09 | Show or hide modules | Built | Settings. |
| UX-10 | Side panel to open a record without leaving the page | Built | LIFE-PANEL-001 v0.1.1: Tasks, Job Tracker, Projects and Calendar. |
| UX-11 | Split view (two pages side by side) | Built | Read-only reference pane beside a page (LIFE-SPLIT-001). |
| UX-12 | Layout density and motion settings | Built | Motion (LIFE-A11Y-001); density: Compact, Comfortable, Spacious (LIFE-DENSITY-001). |
| UX-13 | Rearrangeable home widgets | Built | Move and hide blocks on Home (LIFE-HOME-001); resizing left out. |
| UX-14 | Return to the last page and scroll position | Built | LIFE-RESUME-001 |
| UX-15 | Loading, error, empty and offline states | Built | LIFE-STATES-001 v0.1.1: loading and slow connection, page errors, offline, blocked or full storage, blocked clipboard, form focus, "added" messages with Undo. Session expired is not applicable (no sign-in). |

### Visual tools (research tier P2)

| ID | Item | Status | Notes |
|---|---|---|---|
| VT-01 | Board: place records as cards and link them | Not started | Would need a canvas library (React Flow is MIT-licensed; tldraw's SDK licence must be checked first). |
| VT-02 | Links map | Not started | Needs links between records first (roadmap R3). |
| VT-03 | Focus mode | Not started | Small: one task, timer, notes. No scores or streaks. |
| VT-04 | Collections as covers | Partial | Shelves use a card grid. Library is a list. |
| VT-05 | Learning paths | Not started | Roadmap R4. |

### Optional extras (research tier P3)

| ID | Item | Status | Notes |
|---|---|---|---|
| EX-01 | Illustrated home view (2D, clickable objects) | Not started | Only after VT-01 to VT-03 are in use. |
| EX-02 | 3D version of the home view | Not started | Only if EX-01 is used regularly. Lazy-loaded, never required. |
| EX-03 | Ambient sound | Not started | Off by default. |

### Public landing page

| ID | Item | Status | Notes |
|---|---|---|---|
| LP-01 | Show the real product in the hero | Not started | A live, read-only preview with example data. |
| LP-02 | Move freelance services to the professional portfolio | Built | LIFE-LANDING-001. |
| LP-03 | Tighten spacing between sections | Built | LIFE-LANDING-001. |

## 5. Suggested order

Superseded by the detailed order in `product/remaining-work-plan_v0.1.0.md`, which also lists requirements and owner decisions. The summary below is kept for reference.

1. **Everyday gaps:** motion and density settings (UX-12), return to last place (UX-14).
2. **Focus mode (VT-03):** small, useful daily, no new library.
3. **Links between records (roadmap R3), then the Links map (VT-02).**
4. **Board (VT-01):** after choosing one canvas library.
5. **Optional extras (EX-01 to EX-03):** only after 1 to 4 are in regular use.

The research's six theme names (Botanical, Celestial, Vintage Paper, Studio, Soft Bloom, Midnight) overlap with the five built themes. New themes are added only if the owner asks for a specific look; each must pass the existing contrast tests.

## 6. Performance targets

Core Web Vitals, 75th percentile: LCP within 2.5 s, INP within 200 ms, CLS at most 0.1 (web.dev). Heavy views (board, map, 3D) load only when opened.

## 7. Standards-readiness check

| Standard | Point | Effect on this plan |
|---|---|---|
| ISO 9001 (8.3 design and development) | Each item above gets a spec with requirement and test IDs before it is built | Already the project's practice; no rework |
| ISO 27001 / SOC 2 | No new data leaves the browser; libraries are checked for licence and maintenance before use | Library choice for VT-01 must be recorded in a decision log |
| DPTM | Public demos and screenshots use example data only | Applies to LP-01 |
| WCAG 2.2 AA | Drag alternatives (2.5.7), target size (2.5.8), focus not hidden (2.4.11) | Must be in the acceptance criteria of UX-07, VT-01, EX-01 |

## 8. Documents this plan needs

| Document | Standard followed | Can be generated without owner approval? |
|---|---|---|
| Spec per item (UX-10 etc.) | Owner's specification template; ISO 9001 8.3 | Draft yes; scope needs owner approval |
| Library decision record (canvas library) | ISO 27001 A.5.19 supplier risk; licence review | Draft yes; owner approves |
| Accessibility test results | WCAG 2.2 AA | Yes (factual record) |
| Landing page changes (LP-02) | — | No: owner decision |

## Changelog

| Version | Date | Change |
|---|---|---|
| v0.1.9 | 2026-12-11 | LP-02 and LP-03 built; order now kept in the remaining work plan. |
| v0.1.8 | 2026-12-11 | UX-13 built: customizable Home (LIFE-HOME-001). |
| v0.1.7 | 2026-12-11 | UX-11 built: split view (LIFE-SPLIT-001). |
| v0.1.6 | 2026-12-11 | UX-12 built: density setting (LIFE-DENSITY-001). |
| v0.1.5 | 2026-12-11 | UX-14 built (LIFE-RESUME-001). |
| v0.1.4 | 2026-12-11 | UX-07 built; UX-12 motion setting built (LIFE-A11Y-001). |
| v0.1.3 | 2026-12-11 | UX-15 interface states built. |
| v0.1.2 | 2026-12-11 | UX-04 list view and saved filters built. |
| v0.1.1 | 2026-12-10 | UX-10 side panel built. |
| v0.1.0 | 2026-12-10 | Created from the owner's design research: plain names, status against the built app, suggested order, standards check. |
