import { useEffect, useRef, useState } from 'react'
import Notice from '@/components/Notice'
import { useOnlineStatus } from '@/hooks/useOnlineStatus'
import { storageAvailable } from '@/lib/storageCheck'

/**
 * Workspace-wide notices (LIFE-STATES-001): no internet, back online, and storage blocked by the
 * browser. LifeOS keeps data on this device, so being offline only stops pages that have not
 * loaded yet; blocked storage means nothing will be kept after the tab closes.
 */
export default function ConnectionNotices() {
  const online = useOnlineStatus()
  const [canSave] = useState(storageAvailable)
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

  if (online && !backOnline && canSave) return null
  return (
    <div className="mb-4 space-y-2" data-testid="connection-notices">
      {!online && (
        <Notice tone="warn" role="alert" title="You're offline">
          Your work is still saved on this device. Pages you haven't opened yet will load when
          you're back online.
        </Notice>
      )}
      {backOnline && <Notice tone="ok" role="status" title="Back online" />}
      {!canSave && (
        <Notice tone="warn" role="alert" title="This browser is blocking storage">
          LifeOS can't save, so changes last only until you close this tab. To keep your work, allow
          site data for this site in your browser settings, then reload.
        </Notice>
      )}
    </div>
  )
}
