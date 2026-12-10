import { describe, expect, it } from 'vitest'
import { MAX_IMPORT_LINKS, parseLinkList, siteName, urlKey, webUrl } from './linkImport'

// Synthetic fixtures (LIFE-LIB-001). example.org / example.com are reserved for examples.
describe('parseLinkList', () => {
  it('TC-LIB-001: reads Markdown bullets with descriptions', () => {
    const r = parseLinkList(
      '* [Alpha](https://alpha.example.org/) - Great for tools\n* [Beta](https://beta.example.org) – Fun sites'
    )
    expect(r.links).toEqual([
      {
        title: 'Alpha',
        url: 'https://alpha.example.org/',
        description: 'Great for tools',
        collection: '',
      },
      { title: 'Beta', url: 'https://beta.example.org/', description: 'Fun sites', collection: '' },
    ])
  })

  it('TC-LIB-002: several links on one line share the description', () => {
    const r = parseLinkList(
      '* [A](https://a.example.org) / [B](https://b.example.org) - Daily fun sites'
    )
    expect(r.links.map((l) => [l.title, l.description])).toEqual([
      ['A', 'Daily fun sites'],
      ['B', 'Daily fun sites'],
    ])
  })

  it('TC-LIB-003: headings (#, ►, ▷) set the collection for the links below', () => {
    const text = [
      '► Site Hunting Guide',
      '* [Lists](https://lists.example.org)',
      '▷ Fun Sites / Tools',
      '* [Pointless](https://pointless.example.org) - New sites',
      '## Games',
      '* [Web games](https://games.example.org)',
    ].join('\n')
    expect(parseLinkList(text).links.map((l) => l.collection)).toEqual([
      'Site Hunting Guide',
      'Fun Sites / Tools',
      'Games',
    ])
  })

  it('TC-LIB-004: a chosen collection wins over headings', () => {
    const r = parseLinkList('# Heading\n* [A](https://a.example.org)', [], 'Inbox')
    expect(r.links[0].collection).toBe('Inbox')
  })

  it('TC-LIB-005: bare addresses get the site name as title; trailing punctuation dropped', () => {
    const r = parseLinkList('See https://www.example.com/tools. Also https://example.org - docs')
    expect(r.links.map((l) => [l.title, l.url, l.description])).toEqual([
      ['example.com', 'https://www.example.com/tools', ''],
      ['example.org', 'https://example.org/', 'docs'],
    ])
  })

  it('TC-LIB-006: unsafe and relative links are ignored', () => {
    const r = parseLinkList(
      '* [x](javascript:alert(1))\n* [y](data:text/html,hi)\n* [z](/wiki/misc)\n* [ok](https://ok.example.org)'
    )
    expect(r.links.map((l) => l.title)).toEqual(['ok'])
  })

  it('TC-LIB-007: duplicates in the paste or already saved are skipped and counted', () => {
    const text =
      '* [A](https://a.example.org/)\n* [A again](http://www.a.example.org)\n* [B](https://b.example.org)'
    const r = parseLinkList(text, ['https://b.example.org/'])
    expect(r.links.map((l) => l.title)).toEqual(['A'])
    expect(r.duplicates).toBe(2)
  })

  it('TC-LIB-008: stops at the import limit and reports the rest', () => {
    const text = Array.from(
      { length: MAX_IMPORT_LINKS + 3 },
      (_, i) => `https://s${i}.example.org`
    ).join('\n')
    const r = parseLinkList(text)
    expect(r.links).toHaveLength(MAX_IMPORT_LINKS)
    expect(r.overLimit).toBe(3)
  })

  it('TC-LIB-010: a heading or quote line with a plain address keeps the address', () => {
    const r = parseLinkList('# Tools https://a.example.org\n> quote https://b.example.org - nice')
    expect(r.links.map((l) => [l.url, l.description])).toEqual([
      ['https://a.example.org/', ''],
      ['https://b.example.org/', 'nice'],
    ])
    // A plain "> quote" line is not a heading.
    expect(
      parseLinkList('# Real\n> just a quote\n* [x](https://x.example.org)').links[0].collection
    ).toBe('Real')
  })

  it('TC-LIB-011: addresses with parentheses and <angle> forms are kept whole', () => {
    const r = parseLinkList(
      '- [Foo](https://en.wikipedia.org/wiki/Foo_(bar)) - desc\nhttps://en.wikipedia.org/wiki/Baz_(qux)\n[t](<https://e.example.org/a b>)'
    )
    expect(r.links.map((l) => [l.url, l.description])).toEqual([
      ['https://en.wikipedia.org/wiki/Foo_(bar)', 'desc'],
      ['https://en.wikipedia.org/wiki/Baz_(qux)', ''],
      ['https://e.example.org/a%20b', ''],
    ])
  })

  it('TC-LIB-012: titles may contain [brackets]', () => {
    expect(parseLinkList('[a [b] c](https://d.example.org)').links[0].title).toBe('a [b] c')
  })

  it('TC-LIB-013: very long lines are skipped quickly', () => {
    const start = Date.now()
    const r = parseLinkList(
      `${'['.repeat(50000)}\n${'[a]('.repeat(20000)}\n* [ok](https://ok.example.org)`
    )
    expect(r.links.map((l) => l.title)).toEqual(['ok'])
    expect(Date.now() - start).toBeLessThan(500)
  })

  it('TC-LIB-014: links past the limit are not counted as duplicates', () => {
    const urls = Array.from(
      { length: MAX_IMPORT_LINKS + 100 },
      (_, i) => `https://s${i}.example.org`
    )
    const r = parseLinkList([...urls, urls[MAX_IMPORT_LINKS + 50]].join('\n'))
    expect(r.duplicates).toBe(0)
    expect(r.overLimit).toBe(100)
  })

  it('helpers: webUrl, urlKey, siteName', () => {
    expect(webUrl('ftp://x.example.org')).toBeNull()
    expect(webUrl(' https://x.example.org ')).toBe('https://x.example.org/')
    expect(urlKey('https://WWW.Example.org/a/')).toBe(urlKey('http://example.org/a'))
    expect(siteName('https://www.example.org/x')).toBe('example.org')
  })
})
