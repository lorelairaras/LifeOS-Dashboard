import { useEffect, useLayoutEffect, useRef } from 'react'
import { useLocation, useNavigationType } from 'react-router-dom'

// LIFE-RESUME-001. Scroll position in the workspace, one rule per kind of move:
// - Back, Forward or a reload: return to where that page was (saved per page for this tab).
// - A link to another page: start at the top.
// - Only the address's query changes (a record opened or closed, a filter): stay where you are.
// React Router's ScrollRestoration is not used: it also restores on links, and it runs before a
// page that loads on demand has arrived.
const KEY = 'lifeos-scroll'

// The page whose position is being recorded. Null while a page change is in progress, so the
// browser's own adjustments then (a short loading screen clamps the scroll) are not saved over
// the position about to be restored.
let recordingFor: string | null = null

function readAll(): Record<string, number> {
  try {
    const parsed: unknown = JSON.parse(sessionStorage.getItem(KEY) ?? '{}')
    return parsed && typeof parsed === 'object' ? (parsed as Record<string, number>) : {}
  } catch {
    return {}
  }
}

// Always an instant jump: the page uses smooth scrolling for in-page links, and an animated
// restore would be recorded part-way as the new position.
function jump(top: number) {
  window.scrollTo({ top, left: 0, behavior: 'instant' })
}

function save(path: string, y: number) {
  const all = readAll()
  all[path] = Math.round(y)
  try {
    sessionStorage.setItem(KEY, JSON.stringify(all))
  } catch {
    // Storage blocked: positions are not kept.
  }
}

/** Saves the scroll position of the current page as you scroll. Mount once, outside Suspense. */
export function ScrollMemoryRecorder() {
  useEffect(() => {
    // The browser's own restore would fight this one.
    if ('scrollRestoration' in history) history.scrollRestoration = 'manual'
    const onScroll = () => {
      if (recordingFor !== null) save(recordingFor, window.scrollY)
    }
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => {
      window.removeEventListener('scroll', onScroll)
      // Pages outside the workspace keep the browser's own behaviour.
      if ('scrollRestoration' in history) history.scrollRestoration = 'auto'
    }
  }, [])
  return null
}

/**
 * Applies the rule above once the page is on screen, then resumes recording. Mount next to
 * <Outlet /> inside Suspense: its layout effect runs again when a page that was loading appears,
 * and its clean-up (which pauses recording) runs when a page change starts.
 */
export function ScrollMemoryRestorer() {
  const { pathname, key } = useLocation()
  const type = useNavigationType()
  // The last move handled. The same move can run twice (React's development checks, a page
  // shown again after loading): a finished one is not repeated, an interrupted one is redone.
  const last = useRef<{ path: string; key: string; samePage: boolean; finished: boolean } | null>(
    null
  )

  useLayoutEffect(() => {
    const prev = last.current
    const rerun = prev?.key === key
    if (rerun && prev.finished) {
      recordingFor = pathname
      return () => {
        recordingFor = null
      }
    }
    const samePage = rerun ? prev.samePage : prev?.path === pathname
    const move = { path: pathname, key, samePage, finished: false }
    last.current = move
    let frame = 0
    let cleanupInput = () => {}
    const done = () => {
      move.finished = true
      recordingFor = pathname
    }
    const saved = readAll()[pathname]

    if (samePage) {
      // Same page, only the query changed: stay put, whether by a link or by Back.
      done()
    } else if (type !== 'POP') {
      jump(0)
      done()
    } else if (typeof saved !== 'number' || saved <= 0) {
      done()
    } else {
      // Content that loads or settles a moment later (a page body, a list, fonts) can move the
      // page: hold the position for about half a second, and stop as soon as you scroll,
      // tap or press a key yourself.
      let tries = 0
      const stop = () => {
        cancelAnimationFrame(frame)
        removeInput()
        done()
      }
      const inputs = ['wheel', 'touchstart', 'pointerdown', 'keydown'] as const
      const removeInput = () => inputs.forEach((t) => window.removeEventListener(t, stop))
      inputs.forEach((t) => window.addEventListener(t, stop, { passive: true }))
      const apply = () => {
        if (Math.abs(window.scrollY - saved) > 1) jump(saved)
        if (tries++ < 30) frame = requestAnimationFrame(apply)
        else stop()
      }
      apply()
      cleanupInput = removeInput
    }
    return () => {
      cancelAnimationFrame(frame)
      cleanupInput()
      recordingFor = null
    }
  }, [pathname, key, type])
  return null
}
