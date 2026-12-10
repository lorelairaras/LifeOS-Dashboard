import type { Page } from '@/types'

/** Pure helpers for the page tree. No React, no storage: easy to test. */

const byOrder = (a: Page, b: Page) => a.position - b.position || a.createdAt.localeCompare(b.createdAt)

/** Direct children of `parentId` (null = top level), in display order. */
export function childrenOf(pages: Page[], parentId: string | null): Page[] {
  return pages.filter((p) => p.parentId === parentId).sort(byOrder)
}

/** Every page below `id`, at any depth (not including `id`). */
export function descendantIds(pages: Page[], id: string): string[] {
  const out: string[] = []
  const stack = [id]
  while (stack.length) {
    const current = stack.pop() as string
    for (const p of pages) {
      if (p.parentId === current && !out.includes(p.id)) {
        out.push(p.id)
        stack.push(p.id)
      }
    }
  }
  return out
}

/** The chain from the top-level page down to the parent of `id` (for breadcrumbs). */
export function ancestors(pages: Page[], id: string): Page[] {
  const byId = new Map(pages.map((p) => [p.id, p]))
  const chain: Page[] = []
  const seen = new Set<string>([id])
  let parentId = byId.get(id)?.parentId ?? null
  while (parentId && !seen.has(parentId)) {
    const parent = byId.get(parentId)
    if (!parent) break
    chain.unshift(parent)
    seen.add(parentId)
    parentId = parent.parentId
  }
  return chain
}

/** Position for a new page added at the end of `parentId`'s children. */
export function nextPosition(pages: Page[], parentId: string | null): number {
  const siblings = pages.filter((p) => p.parentId === parentId)
  return siblings.length ? Math.max(...siblings.map((p) => p.position)) + 1 : 0
}

/** Displayed title; untitled pages get a readable fallback. */
export function pageTitle(page: Pick<Page, 'title'>): string {
  return page.title.trim() || 'Untitled'
}

type InlineLike = { type?: string; text?: string; content?: unknown }
type BlockLike = { content?: unknown; children?: unknown }

function inlineText(content: unknown): string {
  if (typeof content === 'string') return content
  if (!Array.isArray(content)) return ''
  return content
    .map((item: InlineLike) => {
      if (typeof item?.text === 'string') return item.text
      // Links wrap their own inline content.
      return inlineText(item?.content)
    })
    .join('')
}

/** All text in a page (title is separate), for search and previews. */
export function pagePlainText(page: Pick<Page, 'content' | 'contentMd'>): string {
  if (!page.content) return page.contentMd ?? ''
  const parts: string[] = []
  const walk = (blocks: unknown) => {
    if (!Array.isArray(blocks)) return
    for (const block of blocks as BlockLike[]) {
      const text = inlineText(block?.content)
      if (text) parts.push(text)
      walk(block?.children)
    }
  }
  walk(page.content)
  return parts.join(' ')
}

/** True when `query` appears in the title, text or tags (case-insensitive). */
export function pageMatches(page: Page, query: string): boolean {
  const q = query.trim().toLowerCase()
  if (!q) return true
  return (
    page.title.toLowerCase().includes(q) ||
    page.tags.some((t) => t.toLowerCase().includes(q)) ||
    pagePlainText(page).toLowerCase().includes(q)
  )
}

/** A safe file name for Markdown export. */
export function exportFileName(page: Pick<Page, 'title'>): string {
  const base = pageTitle(page)
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
  return `${base || 'page'}.md`
}
