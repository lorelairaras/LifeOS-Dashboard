import { useEffect, useRef, useState } from 'react'
import Button from '@/components/Button'
import FormField from '@/components/FormField'
import Input from '@/components/Input'
import Modal from '@/components/Modal'
import { focusFirstInvalid } from '@/lib/formFocus'
import { easyToGuess, MIN_PASSWORD } from '@/lib/protectedBackup'

const copy = {
  protect: { title: 'Protect the backup', action: 'Save protected backup', busy: 'Protecting' },
  open: { title: 'Open the protected backup', action: 'Open', busy: 'Opening' },
}

interface Props {
  mode: keyof typeof copy
  onClose: () => void
  /** Does the work with the password. An Error it throws is shown under the field. */
  onSubmit: (password: string, stillOpen: () => boolean) => Promise<void>
}

/** Asks for a backup password: a new one, typed twice, or the one that opens a file. */
export default function BackupPasswordDialog({ mode, onClose, onSubmit }: Props) {
  const [password, setPassword] = useState('')
  const [again, setAgain] = useState('')
  const [show, setShow] = useState(false)
  const [busy, setBusy] = useState(false)
  const [errors, setErrors] = useState<{ password?: string; again?: string }>({})
  const open = useRef(true)
  useEffect(() => {
    open.current = true
    return () => void (open.current = false)
  }, [])

  const submit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    if (busy) return
    const form = e.currentTarget
    const found: typeof errors = {}
    if (mode === 'protect') {
      // Counted as people see characters, so an emoji is one.
      if ([...password].length < MIN_PASSWORD)
        found.password = `Use at least ${MIN_PASSWORD} characters.`
      else if (easyToGuess(password)) found.password = 'This is easy to guess. Use different words.'
      else if (password !== again) found.again = 'The two passwords are different.'
    } else if (!password) found.password = 'Type the password.'
    setErrors(found)
    if (found.password || found.again) return focusFirstInvalid(form)
    setBusy(true)
    // Hidden before it is sent on, or the browser may remember it as ordinary text.
    setShow(false)
    try {
      await onSubmit(password, () => open.current)
    } catch (err) {
      if (!open.current) return
      setErrors({ password: err instanceof Error ? err.message : 'That did not work. Try again.' })
      focusFirstInvalid(form)
    }
    if (open.current) setBusy(false)
  }

  const type = show ? 'text' : 'password'
  return (
    <Modal isOpen onClose={onClose} title={copy[mode].title} maxWidth="max-w-md">
      <form onSubmit={submit} noValidate className="space-y-4">
        <p className="text-sm text-text-secondary">
          {mode === 'protect'
            ? `Nobody can read the file without this password. LifeOS cannot recover it: if you forget it, the backup is lost. Use at least ${MIN_PASSWORD} characters. Four or more random words work well.`
            : 'This file has a password. Nothing is replaced until you confirm in the next step.'}
        </p>
        <FormField label="Password" htmlFor="backup-password" error={errors.password}>
          <Input
            id="backup-password"
            type={type}
            autoComplete={mode === 'protect' ? 'new-password' : 'current-password'}
            autoCapitalize="none"
            spellCheck={false}
            readOnly={busy}
            value={password}
            error={errors.password}
            onChange={(e) => setPassword(e.target.value)}
          />
        </FormField>
        {mode === 'protect' && (
          <FormField label="Type it again" htmlFor="backup-password-again" error={errors.again}>
            <Input
              id="backup-password-again"
              type={type}
              autoComplete="new-password"
              autoCapitalize="none"
              spellCheck={false}
              readOnly={busy}
              value={again}
              error={errors.again}
              onChange={(e) => setAgain(e.target.value)}
            />
          </FormField>
        )}
        <label className="flex min-h-[36px] cursor-pointer items-center gap-2 text-sm text-text-primary">
          <input
            type="checkbox"
            checked={show}
            aria-disabled={busy}
            onChange={(e) => !busy && setShow(e.target.checked)}
            className="h-4 w-4 accent-accent"
          />
          Show the password
        </label>
        <div className="flex flex-wrap justify-end gap-3">
          <Button type="button" variant="ghost" size="sm" onClick={onClose}>
            Cancel
          </Button>
          {/* Not `disabled`, which would drop keyboard focus out of the dialog. */}
          <Button
            type="submit"
            size="sm"
            aria-disabled={busy}
            className="aria-disabled:cursor-not-allowed aria-disabled:opacity-60"
          >
            {busy ? copy[mode].busy : copy[mode].action}
          </Button>
        </div>
      </form>
    </Modal>
  )
}
