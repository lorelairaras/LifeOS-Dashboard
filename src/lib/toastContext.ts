import { createContext } from 'react'

export interface ToastInput {
  message: string
  /** Optional action, such as Undo. Ctrl+Z (or Cmd+Z) runs the newest Undo too. */
  action?: { label: string; onClick: () => void }
  /** Shown in full until the user closes it: the message offers back work that was replaced. */
  important?: boolean
  /** The message holds the only copy of someone's work: closing the tab asks first. */
  onlyCopy?: boolean
  /** Milliseconds before it hides; paused while hovered or focused. Default 6000. */
  duration?: number
}

export type ShowToast = (toast: ToastInput) => void

export const ToastContext = createContext<ShowToast | null>(null)
