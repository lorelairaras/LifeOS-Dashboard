/**
 * After a refused submit, moves focus to the first field marked invalid, so keyboard and
 * screen-reader users land on the problem (LIFE-STATES-001, WCAG 3.3.1). Fields get
 * `aria-invalid` from Input, Select and Textarea when they have an error.
 */
export function focusFirstInvalid(form: EventTarget | null) {
  if (!(form instanceof HTMLFormElement)) return
  // Wait one frame so the error state has rendered.
  requestAnimationFrame(() => {
    form.querySelector<HTMLElement>('[aria-invalid="true"]')?.focus()
  })
}
