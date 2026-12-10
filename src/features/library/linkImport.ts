// ============================================================
// Paste a list (LIFE-LIB-001, FR-LIB-06/07): turns Markdown or plain text into links.
// Pure and on-device: nothing is fetched.
// ============================================================

export const MAX_IMPORT_LINKS = 2000

export interface ParsedLink {
  title: string
  url: string
  description: string
  collection: string
}

export interface ParseResult {
  links: ParsedLink[]
  /** Links skipped because the address is already saved or appears earlier in the paste. */
  duplicates: number
  /** Links dropped past MAX_IMPORT_LINKS. */
  overLimit: number
}

/** The address if it is an absolute http(s) URL, otherwise null. */
export function webUrl(raw: string): string | null {
  const s = raw.trim()
  if (!/^https?:\/\//i.test(s)) return null
  try {
    const u = new URL(s)
    return u.protocol === 'http:' || u.protocol === 'https:' ? u.href : null
  } catch {
    return null
  }
}

/** Key used to spot the same link twice: no scheme, no "www.", no trailing slash, lower-case host. */
export function urlKey(url: string): string {
  try {
    const u = new URL(url)
    const path = (u.pathname + u.search + u.hash).replace(/\/+$/, '')
    return u.host.toLowerCase().replace(/^www\./, '') + path
  } catch {
    return url.trim().toLowerCase()
  }
}

/** "github.com" for https://www.github.com/x. */
export function siteName(url: string): string {
  try {
    return new URL(url).host.replace(/^www\./, '')
  } catch {
    return url
  }
}

/** Lines longer than this are skipped: no list line is this long, and it keeps parsing fast. */
export const MAX_LINE_LENGTH = 4000

const HEADING = /^\s*(?:#{1,6}\s+|[►▷▶▸▹]+\s*)(.+?)\s*#*\s*$/u
// [label](address): the label may hold one level of [brackets]; the address may be <a b>
// or hold one level of (parentheses), as in Wikipedia addresses.
const MD_LINK =
  /\[((?:[^[\]\n]|\[[^[\]\n]*\])*)\]\(\s*(?:<([^>\n]+)>|((?:[^()\s]|\([^()\s]*\))+))(?:\s+"[^"]*")?\s*\)/g
const BARE_URL = /https?:\/\/(?:[^\s<>()[\]"']|\([^\s<>()[\]"']*\))+/gi
const mdUrl = (m: RegExpMatchArray) => (m[2] ? m[2].trim().replace(/ /g, '%20') : m[3])
// Text after the links: "- What it is", "– What it is" or ": What it is".
const DESCRIPTION = /^\s*(?:[-–—:|]\s*)?(.*)$/

function cleanHeading(text: string): string {
  return text
    .replace(MD_LINK, '$1')
    .replace(/[*_`]/g, '')
    .replace(/^[\s►▷▶▸▹•·-]+/u, '')
    .trim()
}

/**
 * Finds links in pasted text. `existing` are addresses already saved (skipped as duplicates).
 * `collection`, when given, is used for every link instead of headings.
 */
export function parseLinkList(text: string, existing: string[] = [], collection = ''): ParseResult {
  const seen = new Set(existing.map(urlKey))
  const links: ParsedLink[] = []
  let duplicates = 0
  let overLimit = 0
  let heading = ''
  const overSeen = new Set<string>()

  const take = (rawUrl: string, title: string, description: string) => {
    const url = webUrl(rawUrl)
    if (!url) return
    const key = urlKey(url)
    if (seen.has(key)) {
      duplicates++
      return
    }
    if (links.length >= MAX_IMPORT_LINKS) {
      // Counted once each, and never as duplicates of what was added.
      if (!overSeen.has(key)) overLimit++
      overSeen.add(key)
      return
    }
    seen.add(key)
    links.push({
      title: title.trim() || siteName(url),
      url,
      description: description.trim(),
      collection: collection.trim() || heading,
    })
  }

  for (const rawLine of text.split(/\r?\n/)) {
    if (rawLine.length > MAX_LINE_LENGTH) continue
    // A blockquote marker is not part of the content.
    const line = rawLine.replace(/^\s*(?:>\s?)+/, '')
    const mdLinks = [...line.matchAll(MD_LINK)]
    const head = HEADING.exec(line)
    // A heading names a section only when the line holds no web address at all.
    const hasWebLink =
      mdLinks.some((m) => webUrl(mdUrl(m))) || /https?:\/\//i.test(line.replace(MD_LINK, ''))
    if (head && !/^\s*[-*+]\s/.test(line) && !hasWebLink) {
      const name = cleanHeading(head[1])
      if (name) heading = name
      continue
    }

    if (mdLinks.length) {
      const last = mdLinks[mdLinks.length - 1]
      const after = line.slice((last.index ?? 0) + last[0].length)
      const description = (DESCRIPTION.exec(after)?.[1] ?? '').replace(MD_LINK, '$1').trim()
      for (const m of mdLinks) take(mdUrl(m), m[1].replace(/[*_`]/g, ''), description)
      continue
    }

    const bare = [...line.matchAll(BARE_URL)]
    bare.forEach((m, i) => {
      const url = m[0].replace(/[.,;:!?]+$/, '')
      // A description must follow a dash or colon, and ends where the next address starts.
      const end = i + 1 < bare.length ? (bare[i + 1].index ?? line.length) : line.length
      const after = line.slice((m.index ?? 0) + url.length, end)
      const described = /^\s*[-–—:|]\s*(.*)$/.exec(after)
      take(url, '', described ? described[1].trim() : '')
    })
  }

  return { links, duplicates, overLimit }
}
