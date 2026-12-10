import { useEffect } from 'react'
import { writeDemoList } from '@/lib/demoStore'

/**
 * Saves `rows` to this browser whenever they change, while `enabled`.
 * Pass `enabled` only once demo rows are actually in state (a "demo ready" flag set
 * together with the load), never just "not signed in": otherwise the first render
 * after sign-out could save the account's rows, or the empty initial state, as demo data.
 */
export function useDemoSave(name: string, rows: unknown[], enabled: boolean): void {
  useEffect(() => {
    if (enabled) writeDemoList(name, rows)
  }, [name, rows, enabled])
}
