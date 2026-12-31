import { useLayoutEffect, useRef, useState } from 'react'
import { rebaseDraft } from '@/lib/editUndo'

/**
 * What the user has typed in a form (LIFE-SAVE-001). When the record behind the form changes
 * (after a save or an Undo), fields the user has not touched since the last save show the new
 * value and fields typed since keep their text. Call `submitted` when the form is sent.
 */
export function useDraft<F extends object>(initial: F) {
  const [form, setForm] = useState(initial)
  const base = useRef(initial)
  const key = JSON.stringify(initial)
  useLayoutEffect(() => {
    const from = base.current
    if (JSON.stringify(from) === key) return
    base.current = initial
    setForm((typed) => rebaseDraft(from, typed, initial))
    // eslint-disable-next-line react-hooks/exhaustive-deps -- `key` stands for `initial`
  }, [key])
  const submitted = () => {
    base.current = form
  }
  return { form, setForm, submitted }
}
