import { useCallback, useState } from 'react'

import type { ComboboxOption } from './comboboxTypes'

/** Snapshots picked options so their labels survive paging and searches that no longer return them. */
export function useRememberedOptions(initialOptions: ComboboxOption[]) {
  const [remembered, setRemembered] = useState(
    () => new Map(initialOptions.map((option) => [option.value, option])),
  )

  const remember = useCallback((option: ComboboxOption) => {
    setRemembered((current) => {
      const known = current.get(option.value)
      if (known != null && known.label === option.label && known.code === option.code && known.description === option.description) {
        return current
      }
      return new Map(current).set(option.value, option)
    })
  }, [])

  const resolve = useCallback(
    (value: string, visible: ComboboxOption[]) =>
      remembered.get(value) ?? visible.find((option) => option.value === value),
    [remembered],
  )

  return { remember, resolve }
}
