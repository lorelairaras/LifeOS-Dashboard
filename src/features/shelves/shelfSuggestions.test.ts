import { describe, expect, it } from 'vitest'
import { suggestFromShelf } from './shelfSuggestions'
import { MUSIC, WATCH } from './shelfConfigs'
import type { ShelfItem } from './shelfTypes'

// Synthetic fixtures (LIFE-MUSIC-001, LIFE-WATCH-001).
const TODAY = '2026-12-10'
let n = 0
function it_(p: Partial<ShelfItem>): ShelfItem {
  n++
  return {
    id: `s${n}`,
    createdAt: '2026-11-01T10:00:00.000Z',
    updatedAt: '',
    title: `Item ${n}`,
    kind: 'anime',
    creator: '',
    genre: '',
    status: 'done',
    rating: 3,
    progress: 0,
    total: null,
    lastTouched: TODAY,
    where: '',
    notes: '',
    tags: [],
    ...p,
  }
}

describe('suggestFromShelf', () => {
  it('TC-SH-001: no items gives no suggestions', () => {
    expect(suggestFromShelf(WATCH, [], TODAY)).toEqual([])
  })

  it('TC-SH-002: continue unfinished series, most recent first, at most two', () => {
    const a = it_({
      title: 'A',
      status: 'active',
      progress: 6,
      total: 12,
      lastTouched: '2026-12-07',
    })
    const b = it_({
      title: 'B',
      kind: 'manhwa',
      status: 'active',
      progress: 87,
      lastTouched: '2026-12-09',
    })
    const c = it_({
      title: 'C',
      status: 'active',
      progress: 1,
      total: 12,
      lastTouched: '2026-11-01',
    })
    const done = it_({ title: 'D', status: 'active', progress: 12, total: 12 })
    const film = it_({ title: 'F', kind: 'film', status: 'active' })
    const s = suggestFromShelf(WATCH, [a, b, c, done, film], TODAY)
    expect(s.filter((x) => x.rule === 'continue').map((x) => x.item.title)).toEqual(['B', 'A'])
    expect(s[0].reason).toBe('Chapter 88 is next; last watched or read yesterday')
    expect(s[1].reason).toBe('Episode 7 of 12 is next; last watched or read 3 days ago')
  })

  it('TC-SH-003: want list oldest first, with the shelf label', () => {
    const a = it_({ title: 'A', kind: 'album', status: 'want', createdAt: '2026-11-03T00:00:00Z' })
    const b = it_({ title: 'B', kind: 'album', status: 'want', createdAt: '2026-10-01T00:00:00Z' })
    const s = suggestFromShelf(MUSIC, [a, b], TODAY)
    expect(s.map((x) => x.item.title)).toEqual(['B', 'A'])
    expect(s[1].reason).toBe('On your Listen next list since 3 Nov')
  })

  it('TC-SH-004: a wanted item in a genre you rate 4+ is suggested beyond the first two', () => {
    const wants = [1, 2, 3].map((i) =>
      it_({
        title: `W${i}`,
        status: 'want',
        rating: null,
        genre: i === 3 ? 'Fantasy' : '',
        createdAt: `2026-0${i}-01T00:00:00Z`,
      })
    )
    const rated = [it_({ genre: 'fantasy', rating: 5 }), it_({ genre: 'Fantasy', rating: 4 })]
    const s = suggestFromShelf(WATCH, [...wants, ...rated], TODAY)
    expect(s.find((x) => x.rule === 'genre')).toMatchObject({
      item: { title: 'W3' },
      reason: 'You rate fantasy 4.5 on average',
    })
  })

  it('TC-SH-005: favourites not touched for 60+ days come back, longest gap first', () => {
    const recent = it_({ title: 'R', rating: 5, lastTouched: '2026-11-20' })
    const old = it_({ title: 'O', rating: 5, lastTouched: '2026-09-01' })
    const meh = it_({ title: 'M', rating: 3, lastTouched: '2026-01-01' })
    const s = suggestFromShelf(MUSIC, [recent, old, meh], TODAY)
    expect(s).toHaveLength(1)
    expect(s[0]).toMatchObject({
      rule: 'revisit',
      reason: 'You rated it 5/5; last listened to 3 months ago',
    })
  })

  it('TC-SH-006: five at most, each item once', () => {
    const many = Array.from({ length: 8 }, (_, i) =>
      it_({
        status: 'active',
        progress: 1,
        total: 5,
        rating: 5,
        lastTouched: '2026-01-01',
        genre: 'x',
        createdAt: `2026-01-0${i + 1}T00:00:00Z`,
      })
    )
    const s = suggestFromShelf(WATCH, many, TODAY)
    expect(s).toHaveLength(5)
    expect(new Set(s.map((x) => x.item.id)).size).toBe(5)
  })

  it('TC-SH-007: the example data gives suggestions on a first visit', () => {
    expect(suggestFromShelf(WATCH, WATCH.seed, TODAY).length).toBeGreaterThan(2)
    expect(suggestFromShelf(MUSIC, MUSIC.seed, TODAY).length).toBeGreaterThan(1)
  })
})
