import { describe, expect, it } from 'vitest'
import {
  DEFAULT_HOME_LAYOUT,
  moveHomeWidget,
  normalizeHomeLayout,
  setHomeWidgetHidden,
} from './homeLayout'

// LIFE-HOME-001
describe('home layout', () => {
  it('TC-HOME-001: a missing or broken stored value gives the default layout', () => {
    expect(normalizeHomeLayout(null)).toEqual(DEFAULT_HOME_LAYOUT)
    expect(normalizeHomeLayout('nonsense')).toEqual(DEFAULT_HOME_LAYOUT)
    expect(normalizeHomeLayout({ order: 5, hidden: 'x' })).toEqual(DEFAULT_HOME_LAYOUT)
  })

  it('TC-HOME-002: unknown and repeated blocks are dropped; missing ones return in place', () => {
    const out = normalizeHomeLayout({
      order: ['tasks', 'bogus', 'tasks', 'focus'],
      hidden: ['prompts', 'bogus', 'prompts'],
    })
    // Kept: tasks then focus. Each missing block goes after the last block that precedes it
    // in the default order.
    expect(out.order).toEqual(['tasks', 'prompts', 'projects', 'actions', 'focus', 'stats'])
    expect(out.hidden).toEqual(['prompts'])
  })

  it('TC-HOME-003: a block moves past the next visible block, not past hidden ones', () => {
    const hidden = setHomeWidgetHidden(DEFAULT_HOME_LAYOUT, 'tasks', true)
    const moved = moveHomeWidget(hidden, 'stats', 1) // next visible after stats is prompts
    const visible = moved.order.filter((x) => !moved.hidden.includes(x))
    expect(visible).toEqual(['focus', 'prompts', 'stats', 'projects', 'actions'])
  })

  it('TC-HOME-004: moving past either end changes nothing', () => {
    expect(moveHomeWidget(DEFAULT_HOME_LAYOUT, 'focus', -1)).toBe(DEFAULT_HOME_LAYOUT)
    expect(moveHomeWidget(DEFAULT_HOME_LAYOUT, 'actions', 1)).toBe(DEFAULT_HOME_LAYOUT)
  })

  it('TC-HOME-005: hide and show', () => {
    const h = setHomeWidgetHidden(DEFAULT_HOME_LAYOUT, 'stats', true)
    expect(h.hidden).toEqual(['stats'])
    expect(setHomeWidgetHidden(h, 'stats', false).hidden).toEqual([])
  })
})
