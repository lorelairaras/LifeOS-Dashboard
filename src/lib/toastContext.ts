import { createContext } from 'react'

export interface ToastInput {
  message: string
  /** Optional action, such as Undo. Ctrl+Z (or Cmd+Z) runs the newest Undo too. */
  action?: { label: string; onClick: () => void }
  /** Milliseconds before it hides; paused while hovered or focused. Default 6000. */
  duration?: number
}

export type ShowToast = (toast: ToastInput) => void

export const ToastContext = createContext<ShowToast | null>(null)
