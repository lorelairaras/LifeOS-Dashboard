import { useContext } from 'react'
import { ToastContext, type ShowToast } from '@/lib/toastContext'

/** Shows a short message at the bottom of the screen, optionally with an action such as Undo. */
export function useToast(): ShowToast {
  const show = useContext(ToastContext)
  if (!show) throw new Error('useToast must be used inside <ToastProvider>')
  return show
}
