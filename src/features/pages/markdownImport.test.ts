import { describe, expect, it } from 'vitest'
import { folderTitle, planImport, resolvePath, type SourceEntry } from './markdownImport'

// Synthetic fixtures only (LIFE-IMPORT-001): never real personal notes.
const md = (path: string, text: string): SourceEntry => ({ path, size: text.length, text })

function plan(entries: SourceEntry[]) {
  let n = 0
  return planImport(entries, {
    now: '2026-12-10T00:00:00.000Z',
    newId: () => `id${++n}`,
    pageHref: (id) => `/dashboard/pages/${id}`,
    rootPosition: 7,
  })
}

const VAULT = [
  md('Vault/README.md', 'Start with [the plan](02%20%E2%80%94%20Learning/Plan.md) and [web](https://example.com).'),
  md('Vault/01 — Career/Interview prep.md', 'See [plan](../02%20—%20Learning/Plan.md#week-1) and [missing](Nope.md).'),
  md('Vault/02 — Learning/Plan.md', '# Plan\n\n- [ ] SQL'),
  md('Vault/02 — Learning/README.md', 'Folder intro'),
  { path: 'Vault/02 — Learning/diagram.png', size: 10 },
  md('Vault/.obsidian/workspace.md', 'ignored'),
]

describe('planImport (LIFE-IMPORT-001)', () => {
  it('TC-IM-001: the chosen folder becomes one root page tagged imported', () => {
    const p = plan(VAULT)
    const root = p.pages[0]
    expect(root.title).toBe('Vault')
    expect(root.parentId).toBeNull()
    expect(root.tags).toEqual(['imported'])
    expect(root.position).toBe(7)
    expect(p.pages.filter((x) => x.parentId === null)).toHaveLength(1)
  })

  it('TC-IM-002: folders become pages without their number prefix, in folder order', () => {
    const p = plan(VAULT)
    const top = p.pages.filter((x) => x.parentId === p.rootId).sort((a, b) => a.position - b.position)
    expect(top.map((x) => x.title)).toEqual(['Career', 'Learning'])
  })

  it('TC-IM-003: a README is its folder page content, not a separate page', () => {
    const p = plan(VAULT)
    const learning = p.pages.find((x) => x.title === 'Learning')
    expect(learning?.contentMd).toBe('Folder intro')
    expect(p.pages.some((x) => x.title === 'README')).toBe(false)
    expect(p.files).toBe(4)
  })

  it('TC-IM-004: hidden folders are ignored and other files are listed as skipped', () => {
    const p = plan(VAULT)
    expect(p.pages.some((x) => x.title === 'workspace')).toBe(false)
    expect(p.skipped).toEqual([{ path: '02 — Learning/diagram.png', reason: 'Not a Markdown file' }])
  })

  it('TC-IM-005: an empty folder blocks the import', () => {
    const p = plan([{ path: 'Vault/a.png', size: 1 }])
    expect(p.blocking).toContain('No Markdown files found in this folder.')
  })

  it('TC-IM-006: files over 1 MB are skipped; over 3 MB in total blocks', () => {
    const big = plan([md('V/a.md', 'x'), { path: 'V/b.md', size: 2_000_000, text: '' }])
    expect(big.skipped).toEqual([{ path: 'b.md', reason: 'Larger than 1 MB' }])
    const many = plan(Array.from({ length: 4 }, (_, i) => ({ path: `V/${i}.md`, size: 900_000, text: '' })))
    expect(many.blocking.join(' ')).toMatch(/3 MB/)
  })

  it('TC-IM-007: relative links (encoded, ../, #anchor) point to the imported page', () => {
    const p = plan(VAULT)
    const planId = p.pages.find((x) => x.title === 'Plan')?.id
    const interview = p.pages.find((x) => x.title === 'Interview prep')
    expect(interview?.contentMd).toContain(`[plan](/dashboard/pages/${planId})`)
    expect(p.pages[0].contentMd).toContain(`[the plan](/dashboard/pages/${planId})`)
  })

  it('TC-IM-008: web links and links to missing files are left as written', () => {
    const p = plan(VAULT)
    expect(p.pages[0].contentMd).toContain('[web](https://example.com)')
    expect(p.pages.find((x) => x.title === 'Interview prep')?.contentMd).toContain('[missing](Nope.md)')
    expect(p.links).toEqual({ total: 3, resolved: 2, unresolved: 1 })
  })

  it('TC-IM-009: files picked without a folder import flat under "Imported notes"', () => {
    const p = plan([md('a.md', 'A'), md('b.md', 'B')])
    expect(p.rootTitle).toBe('Imported notes')
    expect(p.pages.filter((x) => x.parentId === p.rootId).map((x) => x.title).sort()).toEqual(['a', 'b'])
  })

  it('helpers: folder titles and path resolution', () => {
    expect(folderTitle('13 — Resources and Glossary')).toBe('Resources and Glossary')
    expect(folderTitle('Notes')).toBe('Notes')
    expect(resolvePath('a/b', '../c/d.md')).toBe('a/c/d.md')
    expect(resolvePath('', '../x.md')).toBeNull()
  })
})
