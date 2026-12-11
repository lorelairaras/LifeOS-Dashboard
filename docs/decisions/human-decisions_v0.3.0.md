# Human Decisions Log — LifeOS Portfolio Dashboard

**Version:** v0.3.0  
**Date:** 2026-06-03  
**Author:** Rory  
**Status:** Active — updated when decisions requiring human approval arise

---

## Purpose

This log records decisions that cannot be made autonomously — they require the explicit input, approval, or direction of Rory as the product owner.

These include:
- Decisions to add paid tools or services
- Decisions to add AI API integrations
- Decisions to expose personal information publicly
- Decisions to significantly change the project scope
- Decisions to deviate from the free-tools rule
- Any decision marked "awaiting approval" in the decision log

Technical decisions made within the established rules are logged in `docs/product/decision-log.md`, not here.

---

## Open Decisions (Awaiting Input)

None at this time.

---

## Closed Decisions

### HD-001 — Framework Choice

**Date raised:** 2026-06-03  
**Question:** React + Vite or Next.js?  
**Decision:** React + Vite  
**Decided by:** Rory (via project setup conversation)  
**Date resolved:** 2026-06-03

---

### HD-002 — Portfolio Personalisation

**Date raised:** 2026-06-03  
**Question:** Should the portfolio use Rory's real name and email, or placeholder content?  
**Decision:** Personalised to Rory  
**Decided by:** Rory (via project setup conversation)  
**Date resolved:** 2026-06-03

---

### HD-003 — Project Location

**Date raised:** 2026-06-03  
**Question:** Create the project in the current workspace root or a subfolder?  
**Decision:** New subfolder `Sample/lifeos-portfolio`  
**Decided by:** Rory (via project setup conversation)  
**Date resolved:** 2026-06-03

---

## HD-004 — Hide the AI Assistant for now

**Date resolved:** 2026-12-10
**Decision:** The "Coming soon" AI Assistant page is hidden from the sidebar, Ctrl+K search and Settings. Its old address redirects to the dashboard. The page code stays in the repository.
**Options offered:** on-device rule-based helpers (no key, free), bring-your-own API key, both, or hide.
**Why:** the owner chose to hide it until deciding. Any AI API still needs approval of its cost (see below).

## HD-005 — Professional portfolio address

**Date resolved:** 2026-12-10
**Decision:** LifeOS links to https://lorelairaras.github.io/Professional-Portfolio/ ("My portfolio" in the sidebar, the landing header and the contact section). The sidebar link that opens LifeOS's own home is named "Landing page".

## HD-006 — Media download and conversion tools

**Date resolved:** 2026-12-10
**Decision:** Not now. Downloading from YouTube or social sites is against their terms and needs a server; on-device MP4-to-MP3 conversion and transcription of the owner's own files stay on the roadmap as ideas.

---

## Decisions Pending in Future Phases

The following decisions will need to be raised with Rory before the relevant phase begins:

| Phase | Decision needed |
|---|---|
| Phase 7 | Confirm Supabase free tier is acceptable; confirm region/data location |
| Phase 7 | Confirm whether Supabase Auth should be added in Phase 7 or deferred |
| Post-MVP | Approve any AI API integration and confirm cost model |
| Post-MVP | Approve 3D landing page scope and timeline |
| Post-MVP | Decide on custom domain and DNS setup |
| Post-MVP | Decide on analytics tool (Plausible, Umami, or none) |
| If sign-in is added | Expired-session behaviour (LIFE-STATES-001, FR-STATES-09): keep unsaved input, sign in again, return to the same page. Not applicable today because LifeOS has no accounts. |

---

## Changelog

| Version | Date | Change |
|---|---|---|
| v0.3.0 | 2026-12-11 | Recorded the expired-session requirement for when sign-in is added (LIFE-STATES-001). |
| v0.2.0 | 2026-12-10 | Added HD-004 (AI Assistant hidden), HD-005 (portfolio address), HD-006 (media tools not now). |
| v0.1.0 | 2026-06-03 | Human decisions log created with HD-001 through HD-003 |
