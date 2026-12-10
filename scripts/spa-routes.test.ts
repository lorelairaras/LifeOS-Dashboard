import { describe, it, expect } from 'vitest'
import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
// @ts-expect-error -- plain ESM build script without type declarations
import { SPA_ROUTES } from './spa-routes.mjs'

// TC-UI-050 — every route in the router gets a GitHub Pages entry point (AC-UI-06).
describe('spa-routes', () => {
  it('covers every route declared in src/app/router.tsx', () => {
    const router = readFileSync(resolve(__dirname, '../src/app/router.tsx'), 'utf8')
    const paths = [...router.matchAll(/path:\s*'([^']+)'/g)].map((m) => m[1])
    const expected = paths
      // Parameter routes (e.g. pages/:pageId) are served by the 404.html fallback.
      // dev-crash exists only in development (TC-STATES-E07) and is not in the build.
      .filter((p) => p !== '/' && p !== '*' && !p.includes(':') && p !== 'dev-crash')
      .map((p) => (p.startsWith('/') ? p.slice(1) : `dashboard/${p}`))
    expect([...(SPA_ROUTES as string[])].sort()).toEqual([...new Set(expected)].sort())
  })
})
