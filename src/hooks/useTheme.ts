import { useCallback, useEffect, useState } from 'react'
import { colorThemes, paletteFor, type ColorTheme, type ThemeName } from '@/styles/palette'

// Theme preference (spec AC-UI-02, LIFE-THEME-001). Two choices, stored separately:
// mode (light or dark) and colour theme (Sage, Ocean, ...). index.html applies both before
// first paint; these hooks keep React in sync and persist changes. No personal data is stored.
export const THEME_STORAGE_KEY = 'lifeos-theme'
export const COLOR_STORAGE_KEY = 'lifeos-color'
const CHANGE_EVENT = 'lifeos-theme-change'

function readTheme(): ThemeName {
  if (typeof document === 'undefined') return 'light'
  return document.documentElement.dataset.theme === 'dark' ? 'dark' : 'light'
}

function readColor(): ColorTheme {
  if (typeof document === 'undefined') return 'sage'
  const c = document.documentElement.dataset.color
  return (colorThemes as readonly string[]).includes(c ?? '') ? (c as ColorTheme) : 'sage'
}

function syncThemeColorMeta() {
  document
    .querySelector('meta[name="theme-color"]')
    ?.setAttribute('content', paletteFor(readColor(), readTheme()).bg)
}

function store(key: string, value: string) {
  try {
    localStorage.setItem(key, value)
  } catch {
    // Storage can be blocked (private mode); the choice still applies for this visit.
  }
}

export function applyTheme(theme: ThemeName) {
  document.documentElement.dataset.theme = theme
  syncThemeColorMeta()
  store(THEME_STORAGE_KEY, theme)
}

export function applyColor(color: ColorTheme) {
  document.documentElement.dataset.color = color
  syncThemeColorMeta()
  store(COLOR_STORAGE_KEY, color)
}

/** A choice saved in another tab: apply it here too (without saving it again). */
function onOtherTab(e: StorageEvent) {
  const root = document.documentElement
  if (e.key === THEME_STORAGE_KEY && (e.newValue === 'light' || e.newValue === 'dark')) {
    root.dataset.theme = e.newValue
  } else if (e.key === COLOR_STORAGE_KEY) {
    root.dataset.color = (colorThemes as readonly string[]).includes(e.newValue ?? '')
      ? (e.newValue as ColorTheme)
      : 'sage'
  } else return
  syncThemeColorMeta()
  window.dispatchEvent(new Event(CHANGE_EVENT))
}

function useSynced<T>(read: () => T): [T, (v: T) => void] {
  const [value, setValue] = useState<T>(read)
  useEffect(() => {
    const sync = () => setValue(read())
    window.addEventListener(CHANGE_EVENT, sync)
    window.addEventListener('storage', onOtherTab)
    return () => {
      window.removeEventListener(CHANGE_EVENT, sync)
      window.removeEventListener('storage', onOtherTab)
    }
  }, [read])
  return [value, setValue]
}

export function useTheme() {
  const [theme, setThemeState] = useSynced(readTheme)

  const setTheme = useCallback(
    (next: ThemeName) => {
      applyTheme(next)
      setThemeState(next)
      window.dispatchEvent(new Event(CHANGE_EVENT))
    },
    [setThemeState]
  )

  const toggleTheme = useCallback(
    () => setTheme(readTheme() === 'dark' ? 'light' : 'dark'),
    [setTheme]
  )

  return { theme, setTheme, toggleTheme }
}

export function useColorTheme() {
  const [color, setColorState] = useSynced(readColor)

  const setColor = useCallback(
    (next: ColorTheme) => {
      applyColor(next)
      setColorState(next)
      window.dispatchEvent(new Event(CHANGE_EVENT))
    },
    [setColorState]
  )

  return { color, setColor }
}
