# LIFE-LANDING-001 — Landing Page Update

**Feature ID:** LIFE-LANDING-001
**Version:** v0.1.0
**Date:** 2026-12-11
**Owner:** Rory
**Author:** Claude
**Status:** Built, for owner validation
**Standard:** Owner's Standard Confluence functional specification (section order)
**Source:** Research section 9 (landing page); owner decision on 2026-12-11 to move the freelance services to the professional portfolio.
**Supersedes:** the Services parts of `lifeos-product-landing_v0.1.0.md` (see v0.1.1 of that document).

---

## 1. Overview

The public page at `/` now presents LifeOS only. The freelance services list moves to the owner's professional portfolio, and LifeOS links to it. The page gains a working demo that shows one set of records in three views, and the case study states how the product was made.

## 2. Objective

- Keep the landing page about one thing: the product.
- Let a visitor try the core idea (one record, many views) without opening the workspace.
- Show the process behind the product, in order.

## 3. Functional Requirements

| ID | Requirement |
|---|---|
| FR-LAND-01 | The Services section and its navigation entry are removed. The section files stay in the repository, unused. |
| FR-LAND-02 | The Contact section links to the professional portfolio for services. The demo chatbot's services answer names the portfolio. |
| FR-LAND-03 | "What it does" includes a demo of four sample tasks shown as a board, a table or a list. Changing a status in any view changes it in all views and updates the "N of 4 done" count. Nothing is saved. |
| FR-LAND-04 | The demo works by keyboard. The view buttons report their state (`aria-pressed`). Each status control has a label. On the board, when a status change moves a card to another column, focus stays on that card's status control. |
| FR-LAND-05 | The module list is a plain list of links with every summary visible; no content depends on hover. |
| FR-LAND-06 | The case study lists four steps in order: Discovery, Design, Architecture, Iteration. Claims in it match the repository (for example, the AI prompt helper is optional and off on the public site). |
| FR-LAND-07 | Section spacing is reduced so each section reads as one unit. |
| FR-LAND-08 | No sideways scrolling at 320 px; the demo's table scrolls inside its own frame. |

Out of scope: a new hero, new artwork, motion effects. The hero already states the product and its main action.

## 4. Test Traceability

| Requirement | Tests |
|---|---|
| FR-LAND-01, 02 | TC-PF-007 (homepage.spec.ts), section navigation tests |
| FR-LAND-03 | TC-LAND-E01 |
| FR-LAND-04 | TC-LAND-E02, TC-LAND-E05 |
| FR-LAND-05, 06 | TC-LAND-E03 |
| FR-LAND-08; WCAG | TC-LAND-E04 (320 px; axe WCAG 2.2 AA on the changed sections in all three views) |

## 5. Standards Readiness

- WCAG 2.2: 1.3.1 (labelled groups, table caption and headers), 2.4.3 (focus kept on remount), 4.1.2 (toggle state), 4.1.3 (status count), 1.4.11 (status control border uses the muted token).
- ISO 27001 / SOC 2 / DPTM: sample data only; nothing is stored or sent. The privacy statement in the case study was corrected to describe the optional AI helper accurately, which avoids a misleading claim at audit.
- ISO 9001: the requirement change (services moved) is recorded here and in the superseded document's changelog.

## Version History

| Version | Date | Change |
|---|---|---|
| v0.1.0 | 2026-12-11 | Created. |

## Changelog

- **v0.1.0 (2026-12-11):** Initial specification for the landing page update, including the independent review fixes.
