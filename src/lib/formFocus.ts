/**
 * After a refused submit, moves focus to the first field marked invalid, so keyboard and
 * screen-reader users land on the problem (LIFE-STATES-001, WCAG 3.3.1). Fields get
 * `aria-invalid` from Input, Select and Textarea when they have an error.
 */
export function focusFirstInvalid(form: EventTarget | null) {
  if (!(form instanceof HTMLFormElement)) return
  // Wait until the error is on screen. Mostly one frame, but after a slow check Firefox needs more.
  // It stops when the person has moved on to something else.
  const from = document.activeElement
  let frames = 30
  const look = () => {
    const field = form.querySelector<HTMLElement>('[aria-invalid="true"]')
    if (field) field.focus()
    else if (--frames > 0 && form.isConnected && document.activeElement === from)
      requestAnimationFrame(look)
  }
  requestAnimationFrame(look)
}
