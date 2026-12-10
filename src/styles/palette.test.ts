import { describe, it, expect } from 'vitest'
import indexHtml from '../../index.html?raw'
import {
  palette,
  paletteFor,
  colorThemes,
  contrastRatio,
  hexToChannels,
  themeVars,
  type ThemeName,
} from './palette'

// TC-UI-001..003 — WCAG 2.1 AA (1.4.3): normal text needs 4.5:1.
const AA = 4.5
const textTokens = ['ink', 'sec', 'muted', 'accent', 'rose', 'dusk', 'ochre', 'ok', 'bad'] as const
const grounds = ['bg', 'sidebar', 'card', 'hover', 'mist'] as const
const themes: ThemeName[] = ['light', 'dark']

describe.each(themes)('%s theme contrast', (theme) => {
  const p = palette[theme]

  it.each(textTokens.flatMap((t) => grounds.map((g) => [t, g] as const)))(
    '%s text on %s passes AA',
    (token, ground) => {
      expect(contrastRatio(p[token], p[ground])).toBeGreaterThanOrEqual(AA)
    }
  )

  it('on-accent text on accent passes AA', () => {
    expect(contrastRatio(p['on-accent'], p.accent)).toBeGreaterThanOrEqual(AA)
    expect(contrastRatio(p['on-accent'], p['accent-hover'])).toBeGreaterThanOrEqual(AA)
  })
})

describe('palette helpers', () => {
  it('converts hex to rgb channels', () => {
    expect(hexToChannels('#56684F')).toBe('86 104 79')
  })

  it('exposes one CSS variable per token for each theme', () => {
    expect(themeVars('light')['--c-bg']).toBe('250 249 246')
    expect(Object.keys(themeVars('dark'))).toHaveLength(Object.keys(palette.dark).length)
  })

  it('computes known contrast ratios', () => {
    expect(contrastRatio('#000000', '#FFFFFF')).toBeCloseTo(21, 0)
  })
})

// TC-UI-004..006 — colour themes (LIFE-THEME-001) keep AA in light and dark.
describe.each(colorThemes.flatMap((c) => themes.map((t) => [c, t] as const)))(
  '%s colour theme, %s mode',
  (color, mode) => {
    const p = paletteFor(color, mode)

    it.each(textTokens.flatMap((t) => grounds.map((g) => [t, g] as const)))(
      '%s text on %s passes AA',
      (token, ground) => {
        expect(contrastRatio(p[token], p[ground])).toBeGreaterThanOrEqual(AA)
      }
    )

    it('on-accent text on accent passes AA', () => {
      expect(contrastRatio(p['on-accent'], p.accent)).toBeGreaterThanOrEqual(AA)
      expect(contrastRatio(p['on-accent'], p['accent-hover'])).toBeGreaterThanOrEqual(AA)
    })

    it('index.html boot script uses the same background', () => {
      const html = indexHtml
      const pair = `${color}: ['${paletteFor(color, 'light').bg}', '${paletteFor(color, 'dark').bg}']`
      expect(html).toContain(pair)
      expect(p.bg).toBe(paletteFor(color, mode).bg)
    })
  }
)
