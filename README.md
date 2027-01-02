# LifeOS

**One workspace for your notes, tasks and job search.** LifeOS also keeps your budget, projects, habits and saved prompts, and runs entirely in your browser.

**[Open the app](https://lorelairaras.github.io/LifeOS-Dashboard/)**. It is free and needs no account.

![LifeOS home with a greeting, tasks due, open applications, a monthly balance and recent tasks. All of it is sample data](docs/images/home_v1.0.0.jpg)

## The idea

LifeOS keeps notes, tasks, money and job applications in one place, without an account and without sending what you write anywhere.

## What you can do

| Area | What is there |
| --- | --- |
| **Plan** | Today, a calendar, tasks, projects, goals and a weekly review |
| **Write** | Nested pages with a block editor, templates and Markdown export |
| **Find work** | A job tracker from saved to offer, with follow-up dates |
| **Look after yourself** | Budget, habits, food and meals |
| **Collect** | AI prompts, links, music, films, shows and books |

It also has undo, search with Ctrl/Cmd+K, keyboard shortcuts with Ctrl/Cmd+/, drag-and-drop boards, light and dark themes, and a phone layout. You can hide any module you don't need.

The AI Assistant screen is only a placeholder. It does not work yet.

## Your data

Everything you write is saved in your own browser. There is no server, database or account.

> **Keep a backup.** Clearing your browser's site data deletes your LifeOS data. Settings can download a backup, lock it with a password, restore it, or clear everything.

The first visit opens with made-up sample content that you can edit or clear.

## Built with

React 18, TypeScript, Vite and Tailwind CSS. Pages use the BlockNote editor. Vitest and Playwright test it, and GitHub Actions publishes it to GitHub Pages.

## Run it locally

You need [Node.js](https://nodejs.org) 22 or later. There are no keys or settings to add.

```sh
git clone https://github.com/lorelairaras/LifeOS-Dashboard.git
cd LifeOS-Dashboard
npm install
npm run dev
```

Then open `http://localhost:5173`.

| Command | What it does |
| --- | --- |
| `npm run dev` | Starts the app on your computer |
| `npm run build` | Checks types and builds the finished app |
| `npm run lint` | Checks code style |
| `npx vitest run` | Runs the unit tests once |
| `npm run test:e2e` | Tests the app in a real browser |

Before the first browser test, run `npx playwright install`. `.npmrc` makes `npm install` skip strict peer-dependency checks.

Every push to `main` is tested, and published only if the tests pass.

## Project structure

```text
src/app/          Routes, layouts and keyboard shortcuts
src/features/     One folder for each module
src/components/   Shared buttons, dialogs, boards and messages
src/hooks/        Shared behavior, such as saving and themes
src/lib/          Browser storage
src/utils/        Date and budget calculations
src/data/         Sample content for the first visit
docs/             Product, design, testing and deployment documents
```

## Documents

- [All documents](docs/document-index_v1.1.11.md)
- [What is still to be built](docs/product/remaining-work-plan_v0.2.3.md)
- [Older documents](docs/archive/), including plans that were later replaced
- [Changelog](CHANGELOG.md)

## Contributing

Suggestions and bug reports are welcome in [Issues](https://github.com/lorelairaras/LifeOS-Dashboard/issues). For code, make a branch and open a pull request, with commit messages in the [Conventional Commits](https://www.conventionalcommits.org/) style.

## License

No license has been chosen, so all rights are reserved.

## Contact

Made by Lorelai Raras (Rory). [Email](mailto:lorelairaras@gmail.com) · [GitHub](https://github.com/lorelairaras)
