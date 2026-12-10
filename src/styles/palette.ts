// ============================================================
// LifeOS colour palette — single source of truth for both themes.
// Spec: docs/uiux/notion-workspace-design_v0.1.0.md (section 3)
// Tailwind turns these into CSS variables (see tailwind.config.ts);
// palette.test.ts enforces WCAG 2.1 AA contrast for every text token.
// ============================================================

export type ThemeName = 'light' | 'dark'

export const tokenNames = [
  'bg',
  'sidebar',
  'card',
  'hover',
  'mist',
  'line',
  'ink',
  'sec',
  'muted',
  'accent',
  'accent-hover',
  'on-accent',
  'rose',
  'dusk',
  'ochre',
  'ok',
  'bad',
] as const

export type TokenName = (typeof tokenNames)[number]

export const palette: Record<ThemeName, Record<TokenName, string>> = {
  light: {
    bg: '#FAF9F6', // Paper
    sidebar: '#F3F2EE',
    card: '#FFFFFF',
    hover: '#EDEFE8',
    mist: '#DFE7D8', // Mist
    line: '#E6E4DE',
    ink: '#30362F', // Ink
    sec: '#5A6157',
    muted: '#646B61',
    accent: '#56684F', // Sage, deepened for AA text contrast
    'accent-hover': '#475840',
    'on-accent': '#FFFFFF',
    rose: '#825E6C', // Rose, deepened for AA text contrast
    dusk: '#51667A',
    ochre: '#80602A',
    ok: '#3F6B46',
    bad: '#A2433F',
  },
  dark: {
    bg: '#1C201C',
    sidebar: '#222722',
    card: '#272C27',
    hover: '#2E352E',
    mist: '#34402F',
    line: '#343A34',
    ink: '#ECEEE8',
    sec: '#B6BCB1',
    muted: '#9AA195',
    accent: '#A3B999',
    'accent-hover': '#B6CAAD',
    'on-accent': '#1C201C',
    rose: '#D1B4C0',
    dusk: '#A3B7CA',
    ochre: '#DBB574',
    ok: '#93C69E',
    bad: '#E8968F',
  },
}

/** '#56684F' → '86 104 79' (space-separated channels for `rgb(var(--x) / <alpha>)`). */
export function hexToChannels(hex: string): string {
  const h = hex.replace('#', '')
  return [0, 2, 4].map((i) => parseInt(h.slice(i, i + 2), 16)).join(' ')
}

/** CSS custom properties for one theme, e.g. `{ '--c-bg': '250 249 246', ... }`. */
export function themeVars(theme: ThemeName): Record<string, string> {
  return Object.fromEntries(
    tokenNames.map((name) => [`--c-${name}`, hexToChannels(palette[theme][name])]),
  )
}

function luminance(hex: string): number {
  const [r, g, b] = hexToChannels(hex)
    .split(' ')
    .map((v) => Number(v) / 255)
    .map((v) => (v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4))
  return 0.2126 * r + 0.7152 * g + 0.0722 * b
}

/** WCAG 2.1 contrast ratio between two hex colours. */
export function contrastRatio(a: string, b: string): number {
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x)
  return (hi + 0.05) / (lo + 0.05)
}
