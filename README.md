# LifeOS

**One workspace for your notes, tasks and job search.** LifeOS brings pages, tasks, prompts, job applications, budget, projects and habits into one personal workspace that runs entirely in your browser.

**Live demo:** https://lorelairaras.github.io/LifeOS-Dashboard/
**Author:** Rory · **Contact:** lorelairaras@gmail.com · **GitHub:** [@lorelairaras](https://github.com/lorelairaras)
**README version:** v2.1.1

---

## What it is

LifeOS has two parts, both in this repository:

1. **Landing page** (`/`): explains what LifeOS is and links into the dashboard.
2. **Dashboard** (`/dashboard`): the workspace itself.

LifeOS is **frontend only**. There is no server, database or account. Everything you write is saved in your browser's local storage, on your device. The first visit starts with sample content (a made-up persona) that you can edit or clear. Settings has a backup download, a restore and a "clear everything" option. Clearing site data in your browser deletes your LifeOS data, so download a backup now and then.

---

## Features

| Area     | Module        | What you can do                                                         |
| -------- | ------------- | ----------------------------------------------------------------------- |
| Overview | Home          | Today's numbers, your weekly focus and quick actions                    |
| Overview | Today         | A short daily plan: what's due, habits to tick, a daily note            |
| Overview | Calendar      | Month, week and day views of tasks, follow-ups, habits and meals        |
| Pages    | Pages         | Nested pages with a block editor (type `/`), templates, Markdown export |
| Work     | Tasks         | Table or board view, priorities, due dates, drag cards between columns  |
| Work     | Prompts       | Save, tag, search and copy your best AI prompts                         |
| Work     | Projects      | Track projects from idea to done, as a table or a board                 |
| Work     | Goals         | Goals with progress worked out from linked tasks and projects           |
| Life     | Budget        | Log income and expenses and see the monthly balance                     |
| Life     | Job Tracker   | Follow applications from saved to offer, with follow-up dates           |
| Reflect  | Weekly Review | Look back on the week's wins and blockers                               |
| Reflect  | Habits        | Track daily habits and streaks                                          |
| Life     | Food          | Foods you like, and a log of meals                                      |
| Life     | Music         | Albums, songs and artists to hear or keep                               |
| Life     | Watch & Read  | Films, shows and books, from wish list to finished                      |
| Life     | Library       | Saved links in collections, with paste-a-list import                    |
| More     | AI Assistant  | Placeholder only, planned for later                                     |

Working faster:

- **Undo.** Deleting, ticking off or moving something shows a message with an Undo button. Ctrl/Cmd+Z works while it shows.
- **Search and actions.** Ctrl/Cmd+K finds pages and modules, and runs actions such as New page or New task.
- **Keyboard shortcuts.** Ctrl/Cmd+/ (or "Keyboard shortcuts" in the sidebar) lists them all.
- **Boards.** Drag a card by its grip to another column. The card's edit form does the same without a mouse.
- **Themes and layout.** Light and dark themes, a mobile layout, modules you can hide, and WCAG 2.1 AA accessibility work.

---

## Tech stack

All tools are free.

| Layer            | Tool                                              |
| ---------------- | ------------------------------------------------- |
| Framework        | React 18 + Vite + TypeScript (strict)             |
| Styling          | Tailwind CSS                                      |
| Routing          | React Router v6 (dashboard pages lazy-loaded)     |
| Page editor      | BlockNote                                         |
| Storage          | Browser localStorage (no server, no database)     |
| Icons            | lucide-react                                      |
| Unit tests       | Vitest                                            |
| End-to-end tests | Playwright (desktop Chromium and a Pixel 5 phone) |
| Code quality     | ESLint + Prettier                                 |
| CI and hosting   | GitHub Actions, deploying to GitHub Pages         |

---

## Run it locally

You need Node.js 22 or later (the site is built with 24).

```bash
git clone https://github.com/lorelairaras/LifeOS-Dashboard.git
cd LifeOS-Dashboard
npm install
npm run dev
```

`.npmrc` sets `legacy-peer-deps=true`, so `npm install` skips strict peer-dependency checks.

Open `http://localhost:5173`. No environment variables or keys are needed.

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

CI (`.github/workflows/ci.yml`) runs typecheck, lint, unit tests and the build on pull requests into `main` and on pushes to other branches. Each push to `main` (or a manual run) builds the site and deploys it to GitHub Pages through `.github/workflows/deploy-pages.yml`. There are no secrets to set: the site is static files only.

---

## Project structure

```
src/
├── app/          Router, layouts, keyboard shortcuts dialog
├── components/   Shared UI: buttons, dialogs, board, toasts, before/after slider
├── features/     One folder per module: pages, today, tasks, prompts, jobs,
│                 budget, projects, habits, dashboard (route pages),
│                 portfolio (landing), chatbot
├── hooks/        Shared hooks: local collections, toasts, theme, view mode
├── lib/          Browser storage helpers, toast context
├── utils/        Pure helpers (dates, budget maths) with unit tests
├── data/         Sample content for the first visit
├── types/        Shared TypeScript types
└── styles/       Global CSS
docs/             Product, requirements, architecture, UI/UX, QA, deployment
```

---

## Documentation

Product, requirements, architecture, UI/UX, QA and deployment docs live in [`docs/`](docs/). Start with the [document index](docs/document-index_v1.1.1.md); what is still to be built is in the [remaining work plan](docs/product/remaining-work-plan_v0.2.1.md). Documents are versioned by filename, and each one has a changelog at the bottom. Older versions, and documents replaced by later decisions (such as the Supabase and Vercel plans), are kept in [`docs/archive/`](docs/archive/).

## Contributing

Work happens on branches (`feat/`, `fix/`, `docs/`, `chore/`, `test/`). Commits follow [Conventional Commits](https://www.conventionalcommits.org/).

## License

No license has been chosen yet, and the repo has no `LICENSE` file. Until one is added, all rights are reserved.

---

## Changelog

| Version | Date       | Change                                                                                                                                                                                        |
| ------- | ---------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| v2.1.1  | 2026-12-28 | Needs Node.js 22 or later. The browser AI code was removed.                                                                                                                                  |
| v2.1.0  | 2026-12-28 | Features table lists Goals, Calendar, Food, Music, Watch & Read and Library. Links to document index v1.1.0 and remaining work plan v0.2.0.                                                   |
| v2.0.2  | 2026-12-11 | Links point to document index v1.0.1 and remaining work plan v0.1.1.                                                                                                                          |
| v2.0.1  | 2026-12-11 | Documentation section points to document index v1.0.0, the remaining work plan and the archive.                                                                                               |
| v2.0.0  | 2026-12-10 | Rewrite for the frontend-only app: browser storage instead of Supabase, no sign-up, GitHub Pages only (Vercel removed), Pages module, undo, shortcuts, board drag and drop, current structure |
| v1.0.0  | 2026-12-10 | Full rewrite: 11 modules, Supabase auth, GitHub Pages live demo, updated contact, fixed clone URL                                                                                             |
| v0.2.0  | 2026-06-03 | Phases 0–9 complete                                                                                                                                                                           |
