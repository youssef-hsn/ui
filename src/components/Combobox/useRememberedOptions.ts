import { useCallback, useState } from 'react'

import type { ComboboxOption } from './comboboxTypes'

const byValue = (options: ComboboxOption[], value: string) => options.find((option) => option.value === value)

/** Snapshots picked options so their labels survive paging and searches that no longer return them. `initialOptions` is read on every render, so a value changed by the caller keeps its text. */
export function useRememberedOptions(initialOptions: ComboboxOption[]) {
  const [picked, setPicked] = useState<ReadonlyMap<string, ComboboxOption>>(() => new Map())

  const remember = useCallback((option: ComboboxOption) => {
    setPicked((current) => {
      const known = current.get(option.value)
      if (known != null && known.label === option.label && known.code === option.code && known.description === option.description) {
        return current
      }
      return new Map(current).set(option.value, option)
    })
  }, [])

  const resolve = (value: string, visible: ComboboxOption[]) =>
    byValue(initialOptions, value) ?? picked.get(value) ?? byValue(visible, value)

  return { remember, resolve }
}
