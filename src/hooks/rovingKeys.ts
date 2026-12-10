/**
 * Arrow-key handler for a group of mutually exclusive buttons (tabs, radios).
 * Left/Up and Right/Down move and select; Home/End jump to the ends.
 * Pair with roving tabindex: only the selected item has tabIndex 0.
 */
export function rovingKeyHandler<T>(ids: readonly T[], current: T, select: (id: T) => void) {
  return (e: React.KeyboardEvent<HTMLElement>) => {
    const i = ids.indexOf(current)
    let next = -1
    if (e.key === 'ArrowRight' || e.key === 'ArrowDown') next = (i + 1) % ids.length
    else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') next = (i - 1 + ids.length) % ids.length
    else if (e.key === 'Home') next = 0
    else if (e.key === 'End') next = ids.length - 1
    if (next < 0) return
    e.preventDefault()
    select(ids[next])
    const group = e.currentTarget
    requestAnimationFrame(() => {
      group.querySelector<HTMLElement>('[tabindex="0"]')?.focus()
    })
  }
}
