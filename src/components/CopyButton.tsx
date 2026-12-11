import { useState, useEffect, useRef } from 'react'
import { Copy, Check, X } from 'lucide-react'

interface CopyButtonProps {
  text: string
  onCopy?: () => void
  size?: 'sm' | 'md'
  showLabel?: boolean
}

export default function CopyButton({
  text,
  onCopy,
  size = 'sm',
  showLabel = true,
}: CopyButtonProps) {
  // "failed": the browser refused clipboard access, so say so instead of claiming success
  // (LIFE-STATES-001).
  const [state, setState] = useState<'idle' | 'copied' | 'failed'>('idle')
  const copied = state === 'copied'
  const failed = state === 'failed'
  const buttonRef = useRef<HTMLButtonElement>(null)

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(text)
    } catch {
      const ta = document.createElement('textarea')
      ta.value = text
      ta.style.position = 'fixed'
      ta.style.opacity = '0'
      document.body.appendChild(ta)
      ta.select()
      let ok = false
      try {
        ok = document.execCommand('copy')
      } catch {
        ok = false
      }
      document.body.removeChild(ta)
      // The hidden textarea took focus; give it back so keyboard users keep their place.
      buttonRef.current?.focus()
      if (!ok) {
        setState('failed')
        return
      }
    }
    setState('copied')
    onCopy?.()
  }

  useEffect(() => {
    if (state === 'idle') return
    const t = setTimeout(() => setState('idle'), failed ? 4000 : 1500)
    return () => clearTimeout(t)
  }, [state, failed])

  const iconSize = size === 'sm' ? 13 : 15
  const cls =
    size === 'sm'
      ? 'flex items-center gap-1.5 rounded-md px-2.5 py-1 text-xs font-medium transition-colors'
      : 'flex items-center gap-2 rounded-lg px-3 py-1.5 text-sm font-medium transition-colors'

  return (
    <button
      ref={buttonRef}
      type="button"
      aria-label={
        copied
          ? 'Copied to clipboard'
          : failed
            ? "Couldn't copy: the browser blocked the clipboard. Select the text and copy it instead."
            : 'Copy prompt to clipboard'
      }
      title={
        failed
          ? 'The browser blocked the clipboard. Select the text and copy it instead.'
          : undefined
      }
      aria-live="polite"
      onClick={handleCopy}
      data-testid="copy-button"
      className={`${cls} ${
        copied
          ? 'bg-success/10 text-success'
          : failed
            ? 'bg-danger/10 text-danger'
            : 'bg-surface-700 text-text-secondary hover:bg-accent hover:text-on-accent'
      }`}
    >
      {copied ? (
        <Check size={iconSize} aria-hidden="true" />
      ) : failed ? (
        <X size={iconSize} aria-hidden="true" />
      ) : (
        <Copy size={iconSize} aria-hidden="true" />
      )}
      {showLabel && (copied ? 'Copied!' : failed ? "Couldn't copy" : 'Copy')}
    </button>
  )
}
