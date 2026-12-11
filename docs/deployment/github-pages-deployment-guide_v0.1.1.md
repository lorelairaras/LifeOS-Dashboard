# GitHub Pages Deployment Guide — LifeOS Portfolio Dashboard

**Version:** v0.1.1
**Date:** 2026-06-12
**Author:** Rory (drafted by Claude)
**Status:** Active
**Live URL:** https://lorelairaras.github.io/LifeOS-Dashboard/
**Standards referenced:** ISO 27001 A.12.1.2 (change management — deploys gated by a repeatable pipeline), SOC 2 (Availability — SPA fallback documented), DPTM (no personal data on the public deployment)

---

## Build settings

GitHub Pages is the only deployment. Vercel was removed (see `archive/deployment/vercel-deployment-guide_v0.2.0.md`).

| Setting | Value |
|---|---|
| Build command | `npm run build:ghpages` |
| Vite `base` | `/LifeOS-Dashboard/` (set by `--mode ghpages` in `vite.config.ts`); the local dev server uses `/` |
| Deep links | `dist/404.html` is a copy of `index.html` (Pages has no rewrites) |
| Data | None on the server; each visitor's browser starts with fictional sample data |
| Trigger | Push to `main` (`.github/workflows/deploy-pages.yml`) |

The router needs no per-host code: `createBrowserRouter(..., { basename: import.meta.env.BASE_URL })`
picks up whichever base the build used. Internal full-page links use
`import.meta.env.BASE_URL` instead of root-absolute `/...` paths for the same reason.

---

## One-time setup (manual — GitHub UI)

The workflow can only publish when Pages is set to deploy **from Actions**, not from a branch.

1. Open the repo → **Settings → Pages → Build and deployment**.
2. Change **Source** from `Deploy from a branch` to **`GitHub Actions`**.
3. That's it. The next push to `main` (or **Actions → Deploy to GitHub Pages → Run workflow**)
   builds and publishes the site.

> Why the old setting showed a broken site: `Deploy from a branch: main /(root)` serves the
> **raw, unbuilt repository** — an `index.html` that references `/src/main.tsx`, which a browser
> cannot execute. A Vite app must be built before it can be served.

---

## Verifying a deployment

1. **Actions tab** → latest "Deploy to GitHub Pages" run is green.
2. https://lorelairaras.github.io/LifeOS-Dashboard/ loads the LifeOS landing page.
3. Deep link https://lorelairaras.github.io/LifeOS-Dashboard/dashboard loads the workspace with
   sample data (served via the 404.html fallback — the HTTP status is 404
   by GitHub Pages design, but the app loads and routes correctly).
4. No requests to any data service appear in the network tab; the app has no server to call.

---

## Known caveats

| # | Caveat | Impact |
|---|---|---|
| 1 | Deep links return HTTP status 404 (content is still the app) | Cosmetic for users; crawlers/uptime monitors see 404 on sub-routes. The portfolio root returns 200. |
| 2 | (Resolved) Favicon was missing | `public/favicon.svg` and `public/og-image.png` now ship with the site. |
| 3 | Internal nav anchors (`Enter Dashboard`, `View Portfolio`) are full page loads | Accepted: the landing page and the workspace are separate layouts, so a full load between them is expected. |

---

## Security / privacy posture

- The workflow references **no secrets**; there is nothing to leak.
- LifeOS is frontend only: there is no database or server. Every visitor's data stays in their own browser, and the public site starts with fictional sample data.
- The earlier Supabase personal mode and its setup guide were removed (see `archive/deployment/personal-setup-guide_v0.1.0.md` for history).

---

## Changelog

| Version | Date | Change |
|---|---|---|
| v0.1.1 | 2026-12-11 | Brought up to date for the frontend-only app: GitHub Pages only, Supabase and Vercel references removed, verification steps and caveats updated, links to archived guides. |
| v0.1.0 | 2026-06-12 | Initial guide — Actions workflow, mode-switched base, 404 SPA fallback, manual Source switch, caveats. |
