import { useEffect, useRef, useState } from 'react'
import Notice from '@/components/Notice'
import { useOnlineStatus } from '@/hooks/useOnlineStatus'
import { storageStatus } from '@/lib/storageCheck'

/**
 * Workspace-wide notices (LIFE-STATES-001): no internet, back online, and storage blocked or
 * full. LifeOS keeps data on this device, so being offline only stops pages that have not
 * loaded yet; blocked storage means nothing will be kept after the tab closes.
 */
export default function ConnectionNotices() {
  const online = useOnlineStatus()
  const [storage] = useState(storageStatus)
  const [backOnline, setBackOnline] = useState(false)
  const wasOffline = useRef(!online)

  useEffect(() => {
    if (!online) {
      wasOffline.current = true
      setBackOnline(false)
      return
    }
    if (!wasOffline.current) return
    wasOffline.current = false
    setBackOnline(true)
    const t = setTimeout(() => setBackOnline(false), 4000)
    return () => clearTimeout(t)
  }, [online])

  const problems = !online || storage !== 'ok'
  return (
    <>
      {/* Always mounted, so screen readers announce "Back online" when it appears. */}
      <div role="status" aria-live="polite">
        {backOnline && (
          <div className="mb-4">
            <Notice tone="ok" title="Back online" />
          </div>
        )}
      </div>
      {problems && (
        <div className="mb-4 space-y-2" data-testid="connection-notices">
          {!online && (
            <Notice tone="warn" role="alert" title="You're offline">
              Your work is still saved on this device. Pages you haven't opened yet will load when
              you're back online.
            </Notice>
          )}
          {storage === 'blocked' && (
            <Notice tone="warn" role="alert" title="This browser is blocking storage">
              LifeOS can't save, so changes last only until you close this tab. To keep your work,
              allow site data for this site in your browser settings, then reload.
            </Notice>
          )}
          {storage === 'full' && (
            <Notice tone="warn" role="alert" title="Storage for LifeOS is full">
              New changes can't be saved. Download a backup from Settings, then delete records you
              no longer need.
            </Notice>
          )}
        </div>
      )}
    </>
  )
}
