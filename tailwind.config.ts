import type { Config } from 'tailwindcss'
import plugin from 'tailwindcss/plugin'
import { themeVars, colorThemes, colorThemeVars, type TokenName } from './src/styles/palette'

// Every colour reads a CSS variable so light/dark switch at runtime and `/opacity` still works.
// Spec: docs/uiux/notion-workspace-design_v0.1.0.md
const v = (name: TokenName) => `rgb(var(--c-${name}) / <alpha-value>)`

const config: Config = {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      screens: {
        // Wide screen with a mouse: hover-only effects (the landing module accordion) live here.
        hlg: { raw: '(min-width: 1024px) and (hover: hover) and (pointer: fine)' },
      },
      colors: {
        // --- Current tokens (use these in new code) ---
        paper: v('bg'),
        sidebar: v('sidebar'),
        card: v('card'),
        hover: v('hover'),
        mist: v('mist'),
        line: v('line'),
        ink: v('ink'),
        sec: v('sec'),
        muted: v('muted'),
        sage: { DEFAULT: v('accent'), hover: v('accent-hover') },
        'on-accent': v('on-accent'),
        rose: v('rose'),
        dusk: v('dusk'),
        ochre: v('ochre'),
        ok: v('ok'),
        bad: v('bad'),

        // --- Legacy names (call-site compatibility; builder call C-01) ---
        surface: { 900: v('bg'), 800: v('sidebar'), 700: v('hover'), 600: v('line') },
        accent: { DEFAULT: v('accent'), hover: v('accent-hover'), light: v('mist') },
        success: v('ok'),
        warning: v('ochre'),
        danger: v('bad'),
        error: v('bad'),
        text: { primary: v('ink'), secondary: v('sec'), muted: v('muted') },
        ro: {
          void: v('bg'),
          dark: v('sidebar'),
          surface: v('sidebar'),
          card: v('card'),
          pri: v('ink'),
          sec: v('sec'),
          muted: v('muted'),
          pink: v('accent'),
          bloom: v('rose'),
          oracle: v('dusk'),
          gold: v('ochre'),
          success: v('ok'),
          danger: v('bad'),
          deep: v('accent-hover'),
          blood: v('bad'),
        },
      },
      fontFamily: {
        sans: ['"Geist Variable"', 'system-ui', 'sans-serif'],
        display: ['"Newsreader Variable"', 'Georgia', 'serif'],
        mono: ['"JetBrains Mono Variable"', 'ui-monospace', 'monospace'],
      },
      borderRadius: { DEFAULT: '6px', panel: '8px' },
      // Extra steps for soft status tints (bg-ok/12, bg-ochre/8); Tailwind's scale skips them.
      opacity: { 8: '0.08', 12: '0.12' },
      keyframes: {
        'fade-in': {
          from: { opacity: '0', transform: 'translateY(4px)' },
          to: { opacity: '1', transform: 'translateY(0)' },
        },
      },
      animation: { 'fade-in': 'fade-in 0.16s ease-out' },
    },
  },
  plugins: [
    // motion-off / motion-on replace motion-reduce / motion-safe: they also follow the Settings choice (html[data-motion="reduced"]),
    // not only the system setting (LIFE-A11Y-001).
    plugin(({ addVariant }) => {
      addVariant('motion-off', [
        '@media (prefers-reduced-motion: reduce)',
        'html[data-motion="reduced"] &',
      ])
      addVariant(
        'motion-on',
        '@media (prefers-reduced-motion: no-preference) { html:not([data-motion="reduced"]) & }'
      )
    }),
    plugin(({ addBase }) => {
      addBase({
        ':root': { ...themeVars('light'), colorScheme: 'light' },
        ':root[data-theme="dark"]': { ...themeVars('dark'), colorScheme: 'dark' },
        ...Object.fromEntries(
          colorThemes.flatMap((c) => [
            [`:root[data-color="${c}"]:not([data-theme="dark"])`, colorThemeVars(c, 'light')],
            [`:root[data-color="${c}"][data-theme="dark"]`, colorThemeVars(c, 'dark')],
          ])
        ),
      })
    }),
  ],
}

export default config
