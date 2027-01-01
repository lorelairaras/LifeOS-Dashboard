/**
 * Safari does not focus a button or link when it is clicked. Without this, closing a dialog or panel
 * could not give focus back to what opened it, and the keyboard would start again at the top of the
 * page (BUG-A11Y-15). It runs before the click is handled, so the opener is known in time. Focus that
 * is somewhere else on purpose, such as in the page editor, is left alone.
 */
export function focusOnClick(): () => void {
  const onClick = (e: MouseEvent) => {
    const clicked = e.target instanceof Element ? e.target.closest('button, a[href]') : null
    if (!(clicked instanceof HTMLElement)) return
    const now = document.activeElement
    // Buttons inside the page editor, such as the arrow of a folding list, leave the cursor in the text.
    if (now instanceof HTMLElement && now.isContentEditable) return
    if (now !== clicked && (!now || now.contains(clicked))) clicked.focus({ preventScroll: true })
  }
  window.addEventListener('click', onClick, true)
  return () => window.removeEventListener('click', onClick, true)
}
