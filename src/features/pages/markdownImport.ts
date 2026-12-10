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

// Placeholder marker for hidden code: a private-use character that real notes do not contain.
const MARK = ''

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
 * Hides fenced code blocks and inline code behind placeholders, so links written inside code
 * samples stay exactly as written.
 */
function maskCode(text: string): { masked: string; restore: (s: string) => string } {
  const saved: string[] = []
  const hold = (s: string) => `${MARK}${saved.push(s) - 1}${MARK}`
  const out: string[] = []
  let fence: string | null = null
  let block: string[] = []
  for (const line of text.split('\n')) {
    if (fence) {
      block.push(line)
      if (new RegExp(`^ {0,3}\\${fence[0]}{${fence.length},}\\s*$`).test(line)) {
        out.push(hold(block.join('\n')))
        fence = null
        block = []
      }
      continue
    }
    const open = /^ {0,3}(`{3,}|~{3,})/.exec(line)
    if (open) {
      fence = open[1]
      block = [line]
      continue
    }
    out.push(line.replace(/(`+).*?\1/g, hold))
  }
  if (fence) out.push(hold(block.join('\n')))
  return {
    masked: out.join('\n'),
    restore: (s) =>
      s.replace(new RegExp(`${MARK}(\\d+)${MARK}`, 'g'), (_, i: string) => saved[Number(i)]),
  }
}

type LinkCount = { total: number; resolved: number; unresolved: number }

/** The page id for a relative Markdown target; null for a missing or ambiguous file; undefined when it isn't one. */
function lookup(
  target: string,
  fileDir: string,
  idByPath: Map<string, string | null>
): string | null | undefined {
  if (/^[a-z][a-z0-9+.-]*:/i.test(target) || target.startsWith('#') || target.startsWith('/'))
    return undefined
  const [pathPart] = target.split('#')
  if (!isMarkdown(pathPart)) return undefined
  const resolved = resolvePath(fileDir, safeDecode(pathPart))
  return resolved === null ? null : (idByPath.get(resolved.toLowerCase()) ?? null)
}

/**
 * Rewrites Markdown links to other imported files into page links: inline `[label](target)`
 * and reference definitions `[label]: target`. Web links, anchors, absolute paths and anything
 * inside code stay as written. Images become plain links, so opening a page never loads a
 * file from the web. `idByPath` keys are lower-case paths; null marks two files that differ only by case.
 */
export function rewriteLinks(
  text: string,
  fileDir: string,
  idByPath: Map<string, string | null>,
  pageHref: (id: string) => string,
  count: LinkCount
): string {
  const { masked, restore } = maskCode(text)
  const swap = (target: string): string | undefined => {
    const id = lookup(target, fileDir, idByPath)
    if (id === undefined) return undefined
    count.total++
    if (id === null) {
      count.unresolved++
      return undefined
    }
    count.resolved++
    return pageHref(id)
  }
  const unwrap = (t: string) => (t.startsWith('<') ? t.slice(1, -1) : t)
  const rewritten = masked
    // [label](target) or [label](<target with spaces>), with an optional "title". Images: ![alt](target).
    .replace(
      /(!?)\[([^\]]*)\]\((<[^>]+>|[^)\s]+)(\s+"[^"]*")?\)/g,
      (match, bang: string, label: string, rawTarget: string, title = '') => {
        if (bang) return `[${label || 'image'}](${rawTarget}${title})`
        const href = swap(unwrap(rawTarget))
        return href ? `[${label}](${href}${title})` : match
      }
    )
    // [label]: target "title"
    .replace(
      /^( {0,3}\[[^\]]+\]:[ \t]*)(<[^>]+>|\S+)/gm,
      (match, head: string, rawTarget: string) => {
        const href = swap(unwrap(rawTarget))
        return href ? `${head}${href}` : match
      }
    )
  return restore(rewritten)
}

/** Builds the page tree for an import. Does not save anything. */
export function planImport(entries: SourceEntry[], opts: PlanOptions): ImportPlan {
  const skipped: SkippedEntry[] = []
  const blocking: string[] = []

  const firstSegments = new Set(entries.map((e) => e.path.split('/')[0]))
  const sharedRoot = firstSegments.size === 1 && entries.every((e) => e.path.includes('/'))
  const rootTitle = sharedRoot ? [...firstSegments][0] : 'Imported notes'
  const rel = (p: string) =>
    sharedRoot ? p.split('/').slice(1).join('/') : (p.split('/').pop() ?? p)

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
  if (accepted.length > MAX_FILES)
    blocking.push(
      `There are ${accepted.length} files; the most LifeOS imports at once is ${MAX_FILES}.`
    )
  if (bytes > MAX_TOTAL_BYTES)
    blocking.push(
      `The files add up to ${(bytes / 1e6).toFixed(1)} MB; the most LifeOS imports at once is 3 MB.`
    )

  // 2. Ids for the root, every folder and every file, so links can point anywhere.
  const rootId = opts.newId()
  const folderIds = new Map<string, string>([['', rootId]])
  const idOf = new Map<string, string>() // exact path → page id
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
      idOf.set(f.path, folderIds.get(dir) as string)
    } else {
      idOf.set(f.path, opts.newId())
    }
  }
  // Links match paths without regard to case (as on Windows and macOS). Two files that differ
  // only by case are ambiguous, so links to them stay as written.
  const idByPath = new Map<string, string | null>()
  for (const [path, id] of idOf) {
    const key = path.toLowerCase()
    idByPath.set(key, idByPath.has(key) ? null : id)
  }

  // 3. Pages, parents first, children in name order (keeps numbered folders in order).
  const links = { total: 0, resolved: 0, unresolved: 0 }
  const textByPath = new Map(accepted.map((f) => [f.path, f.text]))
  const body = (dir: string, path: string | undefined) =>
    path === undefined
      ? null
      : rewriteLinks(textByPath.get(path) ?? '', dir, idByPath, opts.pageHref, links)

  const page = (
    id: string,
    parentId: string | null,
    title: string,
    contentMd: string | null,
    position: number,
    tags: string[] = []
  ): Page => ({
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

  const pages: Page[] = [
    page(rootId, null, rootTitle, body('', readmeFor.get('')), opts.rootPosition, [IMPORT_TAG]),
  ]

  const dirs = [...folderIds.keys()]
    .filter((d) => d !== '')
    .sort((a, b) => a.split('/').length - b.split('/').length || a.localeCompare(b))
  const childNames = new Map<string, string[]>()
  const addChild = (parent: string, key: string) =>
    childNames.set(parent, [...(childNames.get(parent) ?? []), key])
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
    pages.push(
      page(
        folderIds.get(d) as string,
        folderIds.get(parent) as string,
        folderTitle(name),
        body(d, readmeFor.get(d)),
        positionOf.get(`d:${d}`) ?? 0
      )
    )
  }
  for (const f of accepted) {
    const dir = f.path.split('/').slice(0, -1).join('/')
    if (readmeFor.get(dir) === f.path) continue
    const name = f.path.split('/').pop() as string
    pages.push(
      page(
        idOf.get(f.path) as string,
        folderIds.get(dir) as string,
        fileTitle(name),
        body(dir, f.path) ?? '',
        positionOf.get(`f:${f.path}`) ?? 0
      )
    )
  }

  return {
    rootTitle,
    rootId,
    pages,
    folders: dirs.length,
    files: accepted.length,
    links,
    bytes,
    skipped,
    blocking,
  }
}
