const FIELD_SELECTOR = [
  'input:not([type=hidden]):not(:disabled)',
  'textarea:not(:disabled)',
  'select:not(:disabled)',
  '[role=combobox]:not([aria-disabled=true])',
].join(', ')

/** Focuses the first form field in `container`. Returns whether one was found. */
export function focusFirstField(container: HTMLElement): boolean {
  const field = container.querySelector<HTMLElement>(FIELD_SELECTOR)
  if (field == null) return false
  field.focus()
  return true
}
