# LifeOS

**One app to run your day instead of seven.** It brings tasks, prompts, job applications, budget, projects, habits and notes together in one personal workspace.

**Live demo:** https://lorelairaras.github.io/LifeOS-Dashboard/
**Author:** Rory · **Contact:** lorelairaras@gmail.com · **GitHub:** [@lorelairaras](https://github.com/lorelairaras)
**README version:** v1.0.0

---

## What it is

LifeOS has two parts, both in this repository:

1. **Portfolio / landing page** (`/`): explains what LifeOS is and links into the dashboard.
2. **Dashboard** (`/dashboard`): the personal workspace itself.

The live demo always runs with example data: you can try everything, but changes are not saved. To keep your data, run your own copy and connect your own free Supabase project (see [Your own dashboard](#your-own-dashboard)).

### Where it's heading

LifeOS is becoming a **Notion-inspired connected workspace**: pages you can nest and write in, tasks and projects you can view as a table or a board, plus search and templates. The plan is for every record to also be a page. The design direction is a warm, minimal look. The redesign is in planning, and its spec will be linked here once it is approved.

---

## Features today

| Area     | Module        | What you can do                                                |
| -------- | ------------- | -------------------------------------------------------------- |
| Overview | Home          | See today's numbers, your weekly focus and quick actions       |
| Overview | Today         | Plan the day with a short morning ritual                       |
| Work     | Tasks         | Create, edit, filter and complete tasks by status and priority |
| Work     | Prompts       | Save, tag, search and copy your best AI prompts                |
| Work     | Projects      | Track projects from idea to done                               |
| Life     | Budget        | Log income and expenses and see the monthly balance            |
| Life     | Job Tracker   | Follow applications from saved to offer, with follow-up dates  |
| Reflect  | Weekly Review | Look back on the week's wins and blockers                      |
| Reflect  | Habits        | Track daily habits and streaks                                 |
| More     | Notes         | Keep notes in a personal knowledge vault                       |
| More     | AI Assistant  | Placeholder only: planned for a later phase                    |

Other features: sign-up and login (Supabase Auth, self-hosted copies only), a command palette, a demo help chatbot, mobile layout, and WCAG 2.1 AA accessibility work.

---

## Tech stack

All tools are free or have a free tier.

| Layer            | Tool                                                                 |
| ---------------- | -------------------------------------------------------------------- |
| Framework        | React 18 + Vite + TypeScript (strict)                                |
| Styling          | Tailwind CSS                                                         |
| Routing          | React Router v6 (dashboard pages lazy-loaded)                        |
| Data and auth    | Supabase (free tier), optional; without it the app runs in demo mode |
| Icons            | lucide-react                                                         |
| Unit tests       | Vitest                                                               |
| End-to-end tests | Playwright                                                           |
| Code quality     | ESLint + Prettier                                                    |
| CI               | GitHub Actions: typecheck, lint, unit tests, build                   |
| Hosting          | GitHub Pages (live demo). Vercel config is also included.            |

---

## Run it locally

You need Node.js 20.

```bash
git clone https://github.com/lorelairaras/LifeOS-Dashboard.git
cd LifeOS-Dashboard
npm install
npm run dev
```

`.npmrc` sets `legacy-peer-deps=true`, so `npm install` skips strict peer-dependency checks.

Open `http://localhost:5173`. With no environment variables set, the app runs in demo mode.

### Your own dashboard

1. Create a free project at [supabase.com](https://supabase.com).
2. Copy `.env.example` to `.env.local` and fill in `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY`.
3. Restart `npm run dev` and sign up from `/signup`.

Never commit `.env.local`. It is already listed in `.gitignore`. For the full walkthrough, see the [personal setup guide](docs/deployment/personal-setup-guide_v0.1.0.md).

---

## Scripts

| Command                 | Purpose                                                 |
| ----------------------- | ------------------------------------------------------- |
| `npm run dev`           | Start the development server                            |
| `npm run build`         | Typecheck and build for production                      |
| `npm run build:ghpages` | Build for GitHub Pages (base path `/LifeOS-Dashboard/`) |
| `npm run preview`       | Preview the production build                            |
| `npm run typecheck`     | TypeScript check only                                   |
| `npm run lint`          | ESLint, zero warnings allowed                           |
| `npm run lint:fix`      | Auto-fix ESLint issues                                  |
| `npm run format`        | Format with Prettier                                    |
| `npm run format:check`  | Check formatting without writing                        |
| `npm test`              | Unit tests in watch mode (Vitest)                       |
| `npx vitest run`        | Unit tests once (what CI runs)                          |
| `npm run test:e2e`      | Playwright end-to-end tests                             |
| `npm run test:e2e:ui`   | Playwright with interactive UI                          |

---

## Deployment

CI (`.github/workflows/ci.yml`) runs typecheck, lint, unit tests and the build on pull requests into `main` and on pushes to other branches. Each push to `main` (or a manual run) builds and deploys the demo to GitHub Pages through `.github/workflows/deploy-pages.yml`. The Pages build sets no Supabase keys, so the public site always stays in demo mode.

---

## Project structure

```
src/
├── app/          Router and layouts (landing, dashboard)
├── components/   Shared, reusable UI components
├── features/     One folder per module: dashboard (all route pages), tasks,
│                 prompts, jobs, budget, projects, habits, vault, auth,
│                 portfolio, chatbot
├── hooks/        Shared hooks (auth, weekly focus, motion)
├── lib/          Supabase client, auth context, helpers, AI stubs
├── utils/        Pure helpers (dates, budget maths) with unit tests
├── data/         Shared demo data
├── types/        Shared TypeScript types
└── styles/       Global CSS
docs/             Product, requirements, architecture, UI/UX, QA, deployment
```

---

## Documentation

Product, requirements, architecture, UI/UX, QA and deployment docs live in [`docs/`](docs/). Start with the [document index](docs/document-index_v0.20.0.md). Documents are versioned by filename, and each one has a changelog at the bottom.

## Contributing

Work happens on branches (`feat/`, `fix/`, `docs/`, `chore/`, `test/`) and reaches `main` only through pull requests. Commits follow [Conventional Commits](https://www.conventionalcommits.org/).

## License

No license has been chosen yet, and the repo has no `LICENSE` file. Until one is added, all rights are reserved.

---

## Changelog

| Version | Date       | Change                                                                                                                                                                                                                                                                                    |
| ------- | ---------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| v1.0.0  | 2026-12-10 | Full rewrite (README.md keeps its name so GitHub renders it; versioning is tracked here instead): reflects the current app (11 modules, Supabase auth, GitHub Pages live demo), updated contact email, fixed clone URL, removed stale phase table, added Notion-style workspace direction |
| v0.2.0  | 2026-06-03 | Phases 0–9 complete                                                                                                                                                                                                                                                                       |
