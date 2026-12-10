import { describe, it, expect } from 'vitest'
import type { Page } from '@/types'
import {
  ancestors,
  childrenOf,
  descendantIds,
  exportFileName,
  nextPosition,
  pageMatches,
  pagePlainText,
  pageTitle,
} from './pageTree'
import { pagesReducer } from './pagesReducer'
import { buildDemoPages } from './demoPages'

const p = (id: string, parentId: string | null, extra: Partial<Page> = {}): Page => ({
  id,
  parentId,
  title: id,
  icon: null,
  content: [],
  contentMd: null,
  tags: [],
  position: 0,
  createdAt: '2026-01-01T00:00:00.000Z',
  updatedAt: '2026-01-01T00:00:00.000Z',
  ...extra,
})

// root ─ a ─ a1 ─ a1x
//      └ b
const tree = [p('root', null), p('a', 'root', { position: 0 }), p('b', 'root', { position: 1 }), p('a1', 'a'), p('a1x', 'a1')]

// TC-PG-001..010 — page tree helpers (spec: docs/uiux/pages-editor-design_v0.1.0.md)
describe('pageTree', () => {
  it('TC-PG-001 childrenOf returns direct children in position order', () => {
    const shuffled = [tree[2], tree[1], ...tree.slice(3), tree[0]]
    expect(childrenOf(shuffled, 'root').map((x) => x.id)).toEqual(['a', 'b'])
    expect(childrenOf(tree, null).map((x) => x.id)).toEqual(['root'])
  })

  it('TC-PG-002 descendantIds finds every level, not the page itself', () => {
    expect(descendantIds(tree, 'root').sort()).toEqual(['a', 'a1', 'a1x', 'b'])
    expect(descendantIds(tree, 'b')).toEqual([])
  })

  it('TC-PG-003 ancestors runs from the top down and survives a parent loop', () => {
    expect(ancestors(tree, 'a1x').map((x) => x.id)).toEqual(['root', 'a', 'a1'])
    const loop = [p('x', 'y'), p('y', 'x')]
    expect(ancestors(loop, 'x').map((q) => q.id)).toEqual(['y'])
  })

  it('TC-PG-004 nextPosition appends after the last sibling', () => {
    expect(nextPosition(tree, 'root')).toBe(2)
    expect(nextPosition(tree, 'b')).toBe(0)
  })

  it('TC-PG-005 pageTitle falls back to Untitled', () => {
    expect(pageTitle({ title: '  ' })).toBe('Untitled')
    expect(pageTitle({ title: 'Plan' })).toBe('Plan')
  })

  it('TC-PG-006 pagePlainText reads nested blocks and links, or legacy Markdown', () => {
    const content = [
      { type: 'paragraph', content: [{ type: 'text', text: 'Hello ' }, { type: 'link', content: [{ type: 'text', text: 'world' }] }], children: [{ type: 'paragraph', content: [{ type: 'text', text: 'nested' }], children: [] }] },
    ]
    expect(pagePlainText({ content, contentMd: null })).toBe('Hello world nested')
    expect(pagePlainText({ content: null, contentMd: 'old note' })).toBe('old note')
  })

  it('TC-PG-007 pageMatches searches title, tags and text, ignoring case', () => {
    const page = p('n', null, { title: 'Reading', tags: ['books'], content: null, contentMd: 'Shape Up' })
    expect(pageMatches(page, 'READ')).toBe(true)
    expect(pageMatches(page, 'book')).toBe(true)
    expect(pageMatches(page, 'shape')).toBe(true)
    expect(pageMatches(page, 'zzz')).toBe(false)
    expect(pageMatches(page, '')).toBe(true)
  })

  it('TC-PG-008 exportFileName makes a safe .md name', () => {
    expect(exportFileName({ title: 'Q3 Plan: Draft #2!' })).toBe('q3-plan-draft-2.md')
    expect(exportFileName({ title: '' })).toBe('untitled.md')
    expect(exportFileName({ title: '???' })).toBe('page.md')
  })
})

describe('pagesReducer', () => {
  it('TC-PG-009 DELETE removes the page and all its sub-pages', () => {
    const next = pagesReducer(tree, { type: 'DELETE', payload: 'a' })
    expect(next.map((x) => x.id).sort()).toEqual(['b', 'root'])
  })

  it('TC-PG-010 UPDATE changes only the target page', () => {
    const next = pagesReducer(tree, { type: 'UPDATE', payload: { id: 'b', changes: { title: 'B!' } } })
    expect(next.find((x) => x.id === 'b')?.title).toBe('B!')
    expect(next.find((x) => x.id === 'a')?.title).toBe('a')
  })
})

describe('demo pages', () => {
  it('TC-PG-011 seeds a nested tree whose parents all exist', () => {
    const pages = buildDemoPages()
    const ids = new Set(pages.map((x) => x.id))
    expect(pages.every((x) => x.parentId === null || ids.has(x.parentId))).toBe(true)
    expect(pages.some((x) => x.parentId !== null)).toBe(true)
    expect(new Set(pages.map((x) => x.id)).size).toBe(pages.length)
  })
})
