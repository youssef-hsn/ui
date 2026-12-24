/** Adds or removes `target`, keeping the options' order. Values no longer among the options are kept, never silently dropped. */
export function toggleValue(value: readonly string[], target: string, isChecked: boolean, optionValues: readonly string[]): string[] {
  const next = new Set(value)
  if (isChecked) next.add(target)
  else next.delete(target)
  const unknown = [...next].filter((item) => !optionValues.includes(item))
  return [...unknown, ...optionValues.filter((item) => next.has(item))]
}
