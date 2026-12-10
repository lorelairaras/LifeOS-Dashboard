# LIFE-THEME-001 — Colour Themes

**Feature ID:** LIFE-THEME-001
**Version:** v0.1.1
**Date:** 2026-12-10
**Owner:** Rory
**Author:** Claude
**Status:** Built, for owner validation

---

## Overview

The owner asked to "change overall design like themes on settings". Settings → Appearance now has two choices, stored separately on this device:

- **Mode:** Light or Dark (unchanged, AC-UI-02).
- **Colour theme:** Sage (default), Ocean, Plum, Ember, Graphite.

Every colour theme has light and dark versions, so the 2 choices combine into 10 looks.

## Requirements

| ID | Requirement |
|---|---|
| FR-THEME-01 | Settings shows the colour themes as a radio group with a preview swatch for each, using the current mode. |
| FR-THEME-02 | Picking a theme applies at once across the app, including the logo, and survives reloads. |
| FR-THEME-03 | The saved theme is applied before first paint (no flash), and the browser's `theme-color` matches its background. |
| FR-THEME-04 | Every theme passes WCAG 2.1 AA: all text colours on all five backgrounds (including the mist highlight), and button text on the accent, in light and dark. |
| FR-THEME-05 | An unknown stored value falls back to Sage. |
| FR-THEME-06 | A choice made in one tab applies to other open tabs. |
| FR-THEME-07 | If storage is blocked, the system light/dark preference is still used. |

## Design

- A theme changes only backgrounds, lines and the accent. Text and status colours (ok, warning, error) stay the same, so meaning never changes between themes.
- Colours live in `src/styles/palette.ts` (`colorOverrides`). Tailwind writes them as CSS variables under `:root[data-color="…"]`.
- `index.html` keeps a small copy of each theme's background for the first-paint script; a unit test checks it matches the palette.

## Out of scope

Custom colours picked by the user, fonts and layout density. Possible later.

## Test Traceability

| Requirement | Tests |
|---|---|
| FR-THEME-04, FR-THEME-03 | TC-UI-004..006 (unit, `palette.test.ts`) |
| FR-THEME-01, 02, 05, 06 | TC-UI-012, TC-UI-013 (e2e, `workspace-ui.spec.ts`) |

## Standards readiness

- ISO 27001 / SOC 2 / DPTM: the theme name is the only thing stored; no personal data.
- ISO 9001: requirements have IDs and tests; an independent review runs before merge.
- Accessibility: AA contrast is enforced by tests, so a new theme cannot ship below AA.

## Version History

| Version | Date | Change |
|---|---|---|
| v0.1.1 | 2026-12-10 | After independent review: mist colours lightened (light) or deepened (dark) so all text keeps AA on them; tabs stay in sync; safer first paint. |
| v0.1.0 | 2026-12-10 | Created. Five colour themes, light and dark each. |
