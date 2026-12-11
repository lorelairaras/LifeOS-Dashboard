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
    mist: '#E6ECE0', // Mist, lightened so every text colour keeps AA on it
    line: '#E6E4DE',
    ink: '#30362F', // Ink
    sec: '#5A6157',
    muted: '#646B61',
    accent: '#56684F', // Sage, deepened for AA text contrast
    'accent-hover': '#475840',
    'on-accent': '#FFFFFF',
    rose: '#76525F', // Rose, deepened for AA text contrast on tinted tags (LIFE-A11Y-001)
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
    mist: '#2E382B',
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

// ------------------------------------------------------------
// Colour themes. Each overrides only the grounds and the accent of the base palette above
// (Sage), in light and dark, so text colours and status colours stay the same and keep AA.
// ------------------------------------------------------------

export const colorThemes = ['sage', 'ocean', 'plum', 'ember', 'graphite'] as const
export type ColorTheme = (typeof colorThemes)[number]

type Override = Partial<Record<TokenName, string>>

export const colorThemeInfo: Record<ColorTheme, { label: string; description: string }> = {
  sage: { label: 'Sage', description: 'Paper and moss' },
  ocean: { label: 'Ocean', description: 'Sea blue and slate' },
  plum: { label: 'Plum', description: 'Soft violet' },
  ember: { label: 'Ember', description: 'Terracotta and sand' },
  graphite: { label: 'Graphite', description: 'Plain greys' },
}

const ground = (
  bg: string,
  sidebar: string,
  card: string,
  hover: string,
  mist: string,
  line: string
): Override => ({
  bg,
  sidebar,
  card,
  hover,
  mist,
  line,
})
const accent = (a: string, aHover: string, on: string): Override => ({
  accent: a,
  'accent-hover': aHover,
  'on-accent': on,
})

export const colorOverrides: Record<ColorTheme, Record<ThemeName, Override>> = {
  sage: { light: {}, dark: {} },
  ocean: {
    light: {
      ...ground('#F7F9FA', '#F0F3F5', '#FFFFFF', '#EAEFF2', '#E2ECF3', '#E1E7EC'),
      ...accent('#2F5E7E', '#264E69', '#FFFFFF'),
    },
    dark: {
      ...ground('#181D22', '#1E242A', '#232A31', '#2A323A', '#28364A', '#313A43'),
      ...accent('#8FB8D8', '#A7C8E2', '#181D22'),
    },
  },
  plum: {
    light: {
      ...ground('#FAF8FA', '#F4F1F4', '#FFFFFF', '#EFEAEF', '#F0E9F1', '#E7E1E7'),
      ...accent('#6E4A72', '#5C3D60', '#FFFFFF'),
    },
    dark: {
      ...ground('#1E1A1F', '#241F25', '#2A242B', '#312A32', '#3F3042', '#3A323B'),
      ...accent('#C9A6CE', '#D8BCDC', '#1E1A1F'),
    },
  },
  ember: {
    light: {
      ...ground('#FBF8F5', '#F6F1EC', '#FFFFFF', '#F1EAE3', '#F6E9E0', '#EAE2DA'),
      ...accent('#9A4A24', '#823D1D', '#FFFFFF'),
    },
    dark: {
      ...ground('#201B18', '#26201C', '#2C2521', '#342B26', '#46322A', '#3B322C'),
      ...accent('#E3A27F', '#ECB899', '#201B18'),
    },
  },
  graphite: {
    light: {
      ...ground('#F8F8F7', '#F1F1F0', '#FFFFFF', '#ECECEA', '#EAEAE8', '#E3E3E1'),
      ...accent('#3D3D3D', '#2B2B2B', '#FFFFFF'),
    },
    dark: {
      ...ground('#171717', '#1D1D1D', '#222222', '#2A2A2A', '#353535', '#303030'),
      ...accent('#D6D6D6', '#E8E8E8', '#171717'),
    },
  },
}

/** The full set of colours for a colour theme in light or dark mode. */
export function paletteFor(color: ColorTheme, mode: ThemeName): Record<TokenName, string> {
  return { ...palette[mode], ...colorOverrides[color][mode] } as Record<TokenName, string>
}

/** CSS custom properties a colour theme changes in one mode (only its overrides). */
export function colorThemeVars(color: ColorTheme, mode: ThemeName): Record<string, string> {
  return Object.fromEntries(
    Object.entries(colorOverrides[color][mode]).map(([name, hex]) => [
      `--c-${name}`,
      hexToChannels(hex as string),
    ])
  )
}

/** '#56684F' → '86 104 79' (space-separated channels for `rgb(var(--x) / <alpha>)`). */
export function hexToChannels(hex: string): string {
  const h = hex.replace('#', '')
  return [0, 2, 4].map((i) => parseInt(h.slice(i, i + 2), 16)).join(' ')
}

/** CSS custom properties for one theme, e.g. `{ '--c-bg': '250 249 246', ... }`. */
export function themeVars(theme: ThemeName): Record<string, string> {
  return Object.fromEntries(
    tokenNames.map((name) => [`--c-${name}`, hexToChannels(palette[theme][name])])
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
