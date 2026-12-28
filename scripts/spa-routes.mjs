// Writes a copy of dist/index.html at every client-side route so GitHub Pages
// serves deep links (e.g. /dashboard/tasks) with HTTP 200 instead of the 404 fallback.
// Spec: docs/uiux/notion-workspace-design_v0.1.0.md, AC-UI-06.
// Usage: node scripts/spa-routes.mjs [distDir]
import { copyFileSync, existsSync, mkdirSync } from 'node:fs'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'

// Keep in sync with src/app/router.tsx (checked by scripts/spa-routes.test.ts).
// Routes with parameters (pages/:pageId) can't be pre-written; they load through 404.html.
export const SPA_ROUTES = [
  'login',
  'signup',
  'dashboard',
  'dashboard/tasks',
  'dashboard/prompts',
  'dashboard/jobs',
  'dashboard/budget',
  'dashboard/projects',
  'dashboard/goals',
  'dashboard/settings',
  'dashboard/today',
  'dashboard/calendar',
  'dashboard/week',
  'dashboard/review',
  'dashboard/oracle',
  'dashboard/habits',
  'dashboard/food',
  'dashboard/music',
  'dashboard/watch',
  'dashboard/library',
  'dashboard/pages',
  'dashboard/vault',
]

export function writeRoutes(distDir) {
  const index = join(distDir, 'index.html')
  if (!existsSync(index)) throw new Error(`No build found at ${index}`)
  for (const route of SPA_ROUTES) {
    const dir = join(distDir, route)
    mkdirSync(dir, { recursive: true })
    copyFileSync(index, join(dir, 'index.html'))
  }
  copyFileSync(index, join(distDir, '404.html')) // unknown paths still render the app's Not Found page
  return SPA_ROUTES.length
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const count = writeRoutes(process.argv[2] ?? 'dist')
  console.log(`spa-routes: wrote ${count} route entry points + 404.html`)
}
