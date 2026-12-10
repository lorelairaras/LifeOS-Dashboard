import type { Page } from '@/types'

/*
 * LIFE-IMPORT-001: turn a folder of Markdown files into a page tree.
 * Pure functions only: the dialog reads the files, this decides what becomes which page.
 * Nothing here touches storage or the network.
 */

export const MAX_FILE_BYTES = 1_000_000
export const MAX_TOTAL_BYTES = 3_000_000
export const MAX_FILES = 1000
export const IMPORT_TAG = 'imported'

/** One entry from the chosen folder. `text` is set only for Markdown files small enough to read. */
export interface SourceEntry {
  /** Path inside the chosen folder, with `/` separators, starting with the folder's own name. */
  path: string
  size: number
  text?: string
}

export interface SkippedEntry {
  path: string
  reason: string
}

export interface ImportPlan {
  rootTitle: string
  rootId: string
  /** Every page to create, parents before children. */
  pages: Page[]
  folders: number
  files: number
  links: { total: number; resolved: number; unresolved: number }
  bytes: number
  skipped: SkippedEntry[]
  /** Reasons the import cannot go ahead (shown in the preview; Import stays disabled). */
  blocking: string[]
}

export interface PlanOptions {
  now: string
  newId: () => string
  /** Link written into a page for another imported page. */
  pageHref: (id: string) => string
  /** Position for the root page among the existing top-level pages. */
  rootPosition: number
}

const isMarkdown = (path: string) => /\.md$/i.test(path)

/** "03 — Career Development" → "Career Development"; leaves other names alone. */
export function folderTitle(name: string): string {
  const stripped = name.replace(/^\d+\s*[—–-]\s*/, '').trim()
  return stripped || name
}

function fileTitle(name: string): string {
  return name.replace(/\.md$/i, '')
}

/** Joins and normalises a relative path against a folder (both `/`-separated). */
export function resolvePath(fromDir: string, href: string): string | null {
  const parts = fromDir ? fromDir.split('/') : []
  for (const seg of href.split('/')) {
    if (seg === '' || seg === '.') continue
    if (seg === '..') {
      if (parts.length === 0) return null
      parts.pop()
    } else parts.push(seg)
  }
  return parts.join('/')
}

function safeDecode(s: string): string {
  try {
    return decodeURIComponent(s)
  } catch {
    return s
  }
}

/**
 * Rewrites Markdown links to other imported files into page links.
 * Web links, anchors and absolute paths are left alone.
 */
export function rewriteLinks(
  text: string,
  fileDir: string,
  idByPath: Map<string, string>,
  pageHref: (id: string) => string,
  count: { total: number; resolved: number; unresolved: number }
): string {
  // [label](target) or [label](<target with spaces>), with an optional "title".
  return text.replace(/(!?)\[([^\]]*)\]\((<[^>]+>|[^)\s]+)(\s+"[^"]*")?\)/g, (match, bang: string, label: string, rawTarget: string, title = '') => {
    if (bang) return match
    const target = rawTarget.startsWith('<') ? rawTarget.slice(1, -1) : rawTarget
    if (/^[a-z][a-z0-9+.-]*:/i.test(target) || target.startsWith('#') || target.startsWith('/')) return match
    const [pathPart] = target.split('#')
    if (!isMarkdown(pathPart)) return match
    count.total++
    const resolved = resolvePath(fileDir, safeDecode(pathPart))
    const id = resolved === null ? undefined : idByPath.get(resolved.toLowerCase())
    if (!id) {
      count.unresolved++
      return match
    }
    count.resolved++
    return `[${label}](${pageHref(id)}${title})`
  })
}

/** Builds the page tree for an import. Does not save anything. */
export function planImport(entries: SourceEntry[], opts: PlanOptions): ImportPlan {
  const skipped: SkippedEntry[] = []
  const blocking: string[] = []

  const firstSegments = new Set(entries.map((e) => e.path.split('/')[0]))
  const sharedRoot = firstSegments.size === 1 && entries.every((e) => e.path.includes('/'))
  const rootTitle = sharedRoot ? [...firstSegments][0] : 'Imported notes'
  const rel = (p: string) => (sharedRoot ? p.split('/').slice(1).join('/') : p.split('/').pop() ?? p)

  // 1. Decide which files are imported.
  const accepted: { path: string; text: string }[] = []
  let bytes = 0
  for (const e of entries) {
    const path = rel(e.path)
    const segments = path.split('/')
    if (segments.some((s) => s.startsWith('.'))) continue // .obsidian, .trash, .DS_Store: not notes
    if (!isMarkdown(path)) {
      skipped.push({ path, reason: 'Not a Markdown file' })
      continue
    }
    if (e.size > MAX_FILE_BYTES) {
      skipped.push({ path, reason: 'Larger than 1 MB' })
      continue
    }
    if (e.text === undefined) {
      skipped.push({ path, reason: 'Could not be read' })
      continue
    }
    accepted.push({ path, text: e.text })
    bytes += e.size
  }

  if (accepted.length === 0) blocking.push('No Markdown files found in this folder.')
  if (accepted.length > MAX_FILES) blocking.push(`There are ${accepted.length} files; the most LifeOS imports at once is ${MAX_FILES}.`)
  if (bytes > MAX_TOTAL_BYTES) blocking.push(`The files add up to ${(bytes / 1e6).toFixed(1)} MB; the most LifeOS imports at once is 3 MB.`)

  // 2. Ids for the root, every folder and every file, so links can point anywhere.
  const rootId = opts.newId()
  const folderIds = new Map<string, string>([['', rootId]])
  const idByPath = new Map<string, string>()
  const readmeFor = new Map<string, string>() // folder path → README path
  for (const f of accepted) {
    const segs = f.path.split('/')
    for (let i = 1; i < segs.length; i++) {
      const dir = segs.slice(0, i).join('/')
      if (!folderIds.has(dir)) folderIds.set(dir, opts.newId())
    }
    const dir = segs.slice(0, -1).join('/')
    const name = segs[segs.length - 1]
    if (/^readme\.md$/i.test(name) && !readmeFor.has(dir)) {
      readmeFor.set(dir, f.path)
      idByPath.set(f.path.toLowerCase(), folderIds.get(dir) as string)
    } else {
      idByPath.set(f.path.toLowerCase(), opts.newId())
    }
  }

  // 3. Pages, parents first, children in name order (keeps numbered folders in order).
  const links = { total: 0, resolved: 0, unresolved: 0 }
  const textByPath = new Map(accepted.map((f) => [f.path, f.text]))
  const body = (dir: string, path: string | undefined) =>
    path === undefined ? null : rewriteLinks(textByPath.get(path) ?? '', dir, idByPath, opts.pageHref, links)

  const page = (id: string, parentId: string | null, title: string, contentMd: string | null, position: number, tags: string[] = []): Page => ({
    id,
    parentId,
    title,
    icon: null,
    content: contentMd === null ? [] : null,
    contentMd,
    tags,
    position,
    createdAt: opts.now,
    updatedAt: opts.now,
  })

  const pages: Page[] = [page(rootId, null, rootTitle, body('', readmeFor.get('')), opts.rootPosition, [IMPORT_TAG])]

  const dirs = [...folderIds.keys()].filter((d) => d !== '').sort((a, b) => a.split('/').length - b.split('/').length || a.localeCompare(b))
  const childNames = new Map<string, string[]>()
  const addChild = (parent: string, key: string) => childNames.set(parent, [...(childNames.get(parent) ?? []), key])
  for (const d of dirs) addChild(d.split('/').slice(0, -1).join('/'), `d:${d}`)
  for (const f of accepted) {
    const dir = f.path.split('/').slice(0, -1).join('/')
    if (readmeFor.get(dir) !== f.path) addChild(dir, `f:${f.path}`)
  }
  const positionOf = new Map<string, number>()
  for (const [, keys] of childNames) {
    keys.sort((a, b) => a.slice(2).localeCompare(b.slice(2), undefined, { numeric: true }))
    keys.forEach((k, i) => positionOf.set(k, i))
  }

  for (const d of dirs) {
    const parent = d.split('/').slice(0, -1).join('/')
    const name = d.split('/').pop() as string
    pages.push(page(folderIds.get(d) as string, folderIds.get(parent) as string, folderTitle(name), body(d, readmeFor.get(d)), positionOf.get(`d:${d}`) ?? 0))
  }
  for (const f of accepted) {
    const dir = f.path.split('/').slice(0, -1).join('/')
    if (readmeFor.get(dir) === f.path) continue
    const name = f.path.split('/').pop() as string
    pages.push(page(idByPath.get(f.path.toLowerCase()) as string, folderIds.get(dir) as string, fileTitle(name), body(dir, f.path) ?? '', positionOf.get(`f:${f.path}`) ?? 0))
  }

  return { rootTitle, rootId, pages, folders: dirs.length, files: accepted.length, links, bytes, skipped, blocking }
}
