import { useCallback, useEffect, useState } from 'react'
import type { ThemeName } from '@/styles/palette'

// Theme preference (spec AC-UI-02). index.html applies it before first paint;
// this hook keeps React in sync and persists changes. No personal data is stored.
export const THEME_STORAGE_KEY = 'lifeos-theme'

const THEME_COLOR: Record<ThemeName, string> = { light: '#FAF9F6', dark: '#1C201C' }

function readTheme(): ThemeName {
  if (typeof document === 'undefined') return 'light'
  return document.documentElement.dataset.theme === 'dark' ? 'dark' : 'light'
}

export function applyTheme(theme: ThemeName) {
  document.documentElement.dataset.theme = theme
  document.querySelector('meta[name="theme-color"]')?.setAttribute('content', THEME_COLOR[theme])
  try {
    localStorage.setItem(THEME_STORAGE_KEY, theme)
  } catch {
    // Storage can be blocked (private mode); the theme still applies for this visit.
  }
}

export function useTheme() {
  const [theme, setThemeState] = useState<ThemeName>(readTheme)

  useEffect(() => {
    const sync = () => setThemeState(readTheme())
    window.addEventListener('lifeos-theme-change', sync)
    return () => window.removeEventListener('lifeos-theme-change', sync)
  }, [])

  const setTheme = useCallback((next: ThemeName) => {
    applyTheme(next)
    setThemeState(next)
    window.dispatchEvent(new Event('lifeos-theme-change'))
  }, [])

  const toggleTheme = useCallback(
    () => setTheme(readTheme() === 'dark' ? 'light' : 'dark'),
    [setTheme],
  )

  return { theme, setTheme, toggleTheme }
}
