import { useEffect, useLayoutEffect, useRef } from 'react'
import { useLocation, useNavigationType } from 'react-router-dom'

// LIFE-RESUME-001. React Router's ScrollRestoration restores scroll before a page that loads
// on demand has arrived, so a long page comes back at the top. This keeps the last position of
// each page for this tab and puts it back once the page is on screen after Back, Forward or a
// reload. New visits to a page (links) still start at the top.
const KEY = 'lifeos-scroll'

function readAll(): Record<string, number> {
  try {
    const parsed: unknown = JSON.parse(sessionStorage.getItem(KEY) ?? '{}')
    return parsed && typeof parsed === 'object' ? (parsed as Record<string, number>) : {}
  } catch {
    return {}
  }
}

/** Saves the scroll position of the current page while you scroll. Mount once, outside Suspense. */
export function ScrollMemoryRecorder() {
  const { pathname } = useLocation()
  const path = useRef(pathname)
  useLayoutEffect(() => {
    path.current = pathname
  }, [pathname])

  useEffect(() => {
    let frame = 0
    const onScroll = () => {
      cancelAnimationFrame(frame)
      frame = requestAnimationFrame(() => {
        const all = readAll()
        all[path.current] = Math.round(window.scrollY)
        try {
          sessionStorage.setItem(KEY, JSON.stringify(all))
        } catch {
          // Storage blocked: positions are not kept.
        }
      })
    }
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => {
      cancelAnimationFrame(frame)
      window.removeEventListener('scroll', onScroll)
    }
  }, [])
  return null
}

/** Puts the saved position back once the page has loaded. Mount next to <Outlet /> inside Suspense. */
export function ScrollMemoryRestorer() {
  const { pathname } = useLocation()
  const type = useNavigationType()
  useLayoutEffect(() => {
    if (type !== 'POP') return
    const saved = readAll()[pathname]
    if (typeof saved === 'number' && Math.abs(window.scrollY - saved) > 2) window.scrollTo(0, saved)
  }, [pathname, type])
  return null
}
