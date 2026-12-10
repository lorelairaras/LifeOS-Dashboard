import { useEffect, useState } from 'react'
import { LoaderCircle } from 'lucide-react'

/** Show nothing for quick loads, so the page does not flash. */
const SHOW_AFTER_MS = 300
/** After this long, say the connection may be slow and offer a reload. */
const SLOW_AFTER_MS = 8000

interface PageLoadingProps {
  /** Centre in the whole screen (first load) instead of the content area. */
  fullScreen?: boolean
}

/**
 * Loading state for a page that is still downloading (LIFE-STATES-001). Hidden for the first
 * 300 ms, then "Loading page", then after 8 s a slow-connection message with Reload.
 */
export default function PageLoading({ fullScreen = false }: PageLoadingProps) {
  const [phase, setPhase] = useState<'wait' | 'loading' | 'slow'>('wait')

  useEffect(() => {
    const a = setTimeout(() => setPhase('loading'), SHOW_AFTER_MS)
    const b = setTimeout(() => setPhase('slow'), SLOW_AFTER_MS)
    return () => {
      clearTimeout(a)
      clearTimeout(b)
    }
  }, [])

  return (
    <div
      className={
        fullScreen ? 'flex min-h-screen items-center justify-center bg-paper px-4' : 'py-20'
      }
    >
      {/* Always present, so the change from loading to slow is announced. */}
      <div role="status" aria-live="polite" className="text-sm text-muted">
        {phase !== 'wait' && (
          <span className="inline-flex items-center gap-2">
            <LoaderCircle
              size={16}
              aria-hidden="true"
              className="animate-spin motion-reduce:animate-none"
            />
            Loading page…
          </span>
        )}
        {phase === 'slow' && (
          <span className="mt-3 block max-w-sm text-sec">
            This is taking longer than usual. Your connection may be slow.{' '}
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="font-medium text-accent hover:underline"
            >
              Reload page
            </button>
          </span>
        )}
      </div>
    </div>
  )
}
