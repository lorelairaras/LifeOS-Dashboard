import { useRouteError } from 'react-router-dom'
import Notice from '@/components/Notice'
import { isLoadError } from '@/lib/loadError'

/**
 * Last-resort screen when the app shell itself fails (LIFE-STATES-001). Page-level problems are
 * caught earlier by RouteErrorBoundary, so the sidebar stays usable; this replaces React
 * Router's developer error page.
 */
export default function AppErrorScreen() {
  const error = useRouteError()
  const loadFailed = isLoadError(error)
  return (
    <main className="flex min-h-screen items-center justify-center bg-paper px-4">
      <div className="w-full max-w-md">
        <Notice
          tone="warn"
          role="alert"
          title={loadFailed ? "LifeOS couldn't load" : 'Something went wrong'}
          actions={
            <>
              <button
                type="button"
                onClick={() => window.location.reload()}
                className="rounded border border-line bg-card px-3 py-1.5 text-sm font-medium text-ink hover:bg-hover"
              >
                Reload page
              </button>
              <a
                href={import.meta.env.BASE_URL}
                className="rounded px-3 py-1.5 text-sm font-medium text-sec hover:text-ink"
              >
                Back to home
              </a>
            </>
          }
        >
          {loadFailed
            ? 'Check your internet connection, then reload. Your saved work is safe on this device.'
            : 'Your saved work is safe on this device. Reloading usually fixes this.'}
        </Notice>
      </div>
    </main>
  )
}
