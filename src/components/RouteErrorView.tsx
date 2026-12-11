import Notice from '@/components/Notice'
import { useOnlineStatus } from '@/hooks/useOnlineStatus'
import { isLoadError } from '@/lib/loadError'

/** What a page shows when it fails to load or crashes (LIFE-STATES-001). */
export default function ErrorView({ error, onRetry }: { error: unknown; onRetry: () => void }) {
  const online = useOnlineStatus()
  const reload = (
    <button
      type="button"
      onClick={() => window.location.reload()}
      className="rounded border border-line bg-card px-3 py-1.5 text-sm font-medium text-ink hover:bg-hover"
    >
      Reload page
    </button>
  )

  if (isLoadError(error)) {
    // React keeps a failed lazy import, so only a reload can fetch the page again.
    return online ? (
      <Notice tone="warn" role="alert" title="This page couldn't load" actions={reload}>
        The connection may have dropped, or LifeOS was updated since you opened it. Your saved work
        is safe. Reloading gets the latest version.
      </Notice>
    ) : (
      <Notice tone="warn" role="alert" title="This page can't load while you're offline">
        Your saved work is safe. Reload when you're back online, or use a page you've already opened
        from the sidebar.
      </Notice>
    )
  }

  return (
    <Notice
      tone="warn"
      role="alert"
      title="Something went wrong on this page"
      actions={
        <>
          <button
            type="button"
            onClick={onRetry}
            className="rounded border border-line bg-card px-3 py-1.5 text-sm font-medium text-ink hover:bg-hover"
          >
            Try again
          </button>
          {reload}
        </>
      }
    >
      Your saved work is safe. Try again, or open another page from the sidebar.
    </Notice>
  )
}
