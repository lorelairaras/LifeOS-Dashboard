# QA Execution Log — LifeOS Portfolio Dashboard

**Version:** v0.25.0
**Date:** 2026-06-15
**Author:** Rory
**Status:** Active
**Supersedes:** qa-execution-log_v0.24.0.md

> Scope: four system improvements — CI quality gate, error boundary + SEO/social meta,
> dead/themed-code cleanup, and a free-tier demo chatbot on the landing page.

---

## Phase 25 — System improvements

### What changed

| # | Improvement | Files |
|---|---|---|
| 1 | CI quality gate | `.github/workflows/ci.yml` (new) — runs typecheck, lint, `vitest run`, and build on PRs into main and on non-main pushes; concurrency cancels superseded runs. |
| 2 | Error boundary | `src/components/ErrorBoundary.tsx` (new) wired in `src/main.tsx` around `<App/>`; friendly fallback with reload + home. |
| 2 | SEO / social | `index.html` Open Graph + Twitter meta, theme-color, favicon link; `public/favicon.svg`, `public/robots.txt`, `public/og-image.png` (new). |
| 3 | Dead-code cleanup | Renamed `WeeklySeancePage` -> `WeeklyReviewPage`, `AIOraclePage` -> `AIAssistantPage` (files, component names, router). Reduced unused `useFlavorNames` hook and unrendered Skills/Projects/Resume sections to inert stubs. |
| 4 | Demo chatbot | `src/features/chatbot/chatbotData.ts` + `ChatWidget.tsx` (new), wired into `PortfolioLayout`. Rule-based, client-side, no API/secret/storage. |

### Gates run

| Gate | Command | Result |
|---|---|---|
| TypeScript typecheck | `npm run typecheck` | PASS (exit 0) |
| ESLint | `npm run lint` | PASS (exit 0, 0 warnings) |
| Unit tests | `npx vitest run` | NOT RUN in sandbox — Windows-installed `node_modules` lacks the Linux Rollup binary. Will run in the new CI workflow (`ubuntu-latest` + `npm ci`) and locally. |
| Production build | `npm run build` | NOT RUN in sandbox — same Rollup-binary cause. CI now runs it on every PR. |

### Standards-readiness notes

- CI gate strengthens change-management traceability (SOC 2 / ISO 9001): no merge to main without passing typecheck, lint, tests, and build.
- Error boundary improves availability (no blank-screen on a render error).
- Chatbot: no PII collected, no third-party calls, no storage — no new DPTM exposure. A clear "scripted demo" label sets expectations.
- OG/Twitter/favicon/robots improve discoverability; no tracking added, so no consent obligation.

### Independent review

A separate review agent (no knowledge of the implementation) reviewed all four changes: typecheck + lint pass; CI valid and gating; ErrorBoundary correct and wired; OG images are absolute URLs; renames complete with no dangling `WeeklySeancePage`/`AIOraclePage` references; stubs inert and unimported; chatbot has no network/secrets/storage, returns a fallback, and meets the stated accessibility checks (labelled launcher, dialog role, aria-live, labelled input, Escape-to-close, focus-on-open) and renders only on the public layout. Verdict: PASS, high confidence. Its one Medium finding (CI could run twice per push on an open PR) was then fixed by scoping the PR trigger to `main` and adding a concurrency guard.

### Known follow-ups

- The four stub files (`useFlavorNames.ts`, `SkillsSection.tsx`, `ProjectsSection.tsx`, `ResumeSection.tsx`) could not be physically deleted (the sandbox mount blocks unlink). They are inert (`export {}`) and unimported; delete locally with `git rm`.
- Chat panel is a non-modal floating widget (no focus trap, focus not returned to launcher on close) — acceptable for a non-blocking widget; can be upgraded later.

---

## Changelog

- **v0.25.0 (2026-06-15):** Four system improvements (CI gate, error boundary + SEO meta, dead-code cleanup + page renames, demo chatbot). typecheck + lint pass; independent review PASS; CI double-run fixed.
- **v0.24.0 (2026-06-13):** Whole-app de-theme and plain-copy pass.
- **v0.23.1 (2026-06-13):** Identity/contact correction.
- **v0.23.0 (2026-06-13):** QA for the product-landing reframe.
