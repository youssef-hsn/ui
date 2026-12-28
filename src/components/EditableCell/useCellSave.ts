import { useEffect, useRef, useState } from 'react'

import type { ComboboxOption } from '@/components/Combobox/comboboxTypes'
import { getErrorMessage } from '@/lib/errorMessage'

export type CellSaveFailure = { option: ComboboxOption; message: string }

type UseCellSaveInput = {
  value?: string
  onSave?: (option: ComboboxOption) => Promise<void>
}

/**
 * One cell's save cycle: the pick in flight, the last failure, and whether the last save succeeded.
 * Picking the current value saves nothing, and presses during a save are ignored.
 * An answer that arrives after the cell unmounted changes nothing.
 */
export function useCellSave({ value, onSave }: UseCellSaveInput) {
  const [pending, setPending] = useState<ComboboxOption | null>(null)
  const [failure, setFailure] = useState<CellSaveFailure | null>(null)
  const [isSaved, setIsSaved] = useState(false)
  const isSaving = useRef(false)
  const latestSave = useRef(0)

  useEffect(
    () => () => {
      latestSave.current += 1
    },
    [],
  )

  const save = async (option: ComboboxOption) => {
    if (onSave == null || isSaving.current) return
    setFailure(null)
    setIsSaved(false)
    if (option.value === value) return

    const ticket = ++latestSave.current
    isSaving.current = true
    setPending(option)
    try {
      await onSave(option)
      if (ticket === latestSave.current) setIsSaved(true)
    } catch (error) {
      if (ticket === latestSave.current) setFailure({ option, message: getErrorMessage(error) })
    } finally {
      if (ticket === latestSave.current) {
        isSaving.current = false
        setPending(null)
      }
    }
  }

  return {
    shownValue: pending?.value ?? value,
    isSaving: pending != null,
    failure,
    isSaved,
    save,
    retry: () => {
      if (failure != null) void save(failure.option)
    },
    dismissFailure: () => setFailure(null),
  }
}
