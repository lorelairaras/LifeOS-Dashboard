import { useEffect } from 'react'
import { useToast } from '@/hooks/useToast'
import { fieldWords, UNDO_REFUSED } from '@/lib/editUndo'
import {
  hasUnsaved,
  onSaveConflict,
  retryUnsaved,
  saveTyping,
  type SaveConflict,
} from '@/lib/storedList'

const RETRY_MS = 10_000

/**
 * Looks after changes the browser refused to store (LIFE-SAVE-001): tries again when there may be
 * room, warns before the tab closes, and says when a newer save from another tab was kept.
 */
export default function SaveGuard() {
  const toast = useToast()
  useEffect(() => {
    const warn = (e: BeforeUnloadEvent) => {
      saveTyping()
      retryUnsaved()
      if (hasUnsaved()) e.preventDefault()
    }
    // Phones often close a tab, or stop it in the background, without "beforeunload" (BUG-SAVE-14).
    const keep = () => {
      saveTyping()
      retryUnsaved()
    }
    const hidden = () => {
      if (document.visibilityState === 'hidden') keep()
    }
    const timer = window.setInterval(retryUnsaved, RETRY_MS)
    window.addEventListener('focus', retryUnsaved)
    window.addEventListener('storage', retryUnsaved)
    window.addEventListener('beforeunload', warn)
    window.addEventListener('pagehide', keep)
    document.addEventListener('visibilitychange', hidden)
    // Conflicts found together are offered in one message.
    let found: SaveConflict[] = []
    const stop = onSaveConflict((conflict) => {
      found.push(conflict)
      if (found.length > 1) return
      queueMicrotask(() => {
        const all = found
        found = []
        const fields = [...new Set(all.flatMap((c) => c.fields))].map(fieldWords).join(', ')
        toast({
          message: `Your change could not be stored, and another tab saved a newer one. The newer one was kept: ${fields}.`,
          important: true,
          onlyCopy: true,
          action: {
            label: 'Use my version',
            onClick: () => {
              const undo = all.map((c) => c.useMine())
              toast({
                message: 'Using your version',
                action: {
                  label: 'Undo',
                  onClick: () => {
                    const undone = undo.map((u) => u())
                    if (!undone.every(Boolean)) toast({ message: UNDO_REFUSED })
                  },
                },
              })
            },
          },
        })
      })
    })
    return () => {
      window.clearInterval(timer)
      window.removeEventListener('focus', retryUnsaved)
      window.removeEventListener('storage', retryUnsaved)
      window.removeEventListener('beforeunload', warn)
      window.removeEventListener('pagehide', keep)
      document.removeEventListener('visibilitychange', hidden)
      stop()
    }
  }, [toast])
  return null
}
