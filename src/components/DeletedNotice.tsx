/** Shown above a form or page whose record was deleted while it was open (LIFE-SAVE-001). */
export default function DeletedNotice({ children }: { children?: React.ReactNode }) {
  return (
    <div
      role="alert"
      className="mb-4 rounded border border-line bg-hover px-3 py-2 text-sm text-ink"
    >
      {children ??
        'This item was deleted, so it can no longer be saved. Your text is still here: copy what you want to keep, or undo the deletion.'}
    </div>
  )
}
