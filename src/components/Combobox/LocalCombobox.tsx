import { useMemo, useState } from 'react'

import { Combobox } from './Combobox'
import type { ComboboxLabels } from './comboboxLabels'
import type { ComboboxAppearance, ComboboxCreateAction, ComboboxFooterAction, ComboboxOption } from './comboboxTypes'
import { buildSearchIndex, searchOptions } from './filterOptions'

export interface LocalComboboxProps {
  /** Every option. Keep the array stable so the search index is built once. */
  options: ComboboxOption[]
  /** The selected value in single mode. */
  value?: string
  /** The selected values in multiple mode. */
  values?: string[]
  /** Allows several picks; the popover stays open after each one. */
  multiple?: boolean
  /** Called with the picked option, `undefined` for the "all" row, or a chip's option on remove. */
  onSelect: (option: ComboboxOption | undefined) => void
  /** Adds an "all" row that selects `undefined`. */
  allOption?: { label: string }
  /** Disables the combobox. With `blockedHint`, it stays focusable and explains why. */
  disabled?: boolean
  /** Explains which parent field to fill first. */
  blockedHint?: string
  /** Trigger text when nothing is selected. */
  placeholder?: string
  /** How the trigger looks: an input-like field, a compact "Add …" button, or the value of a table cell. */
  appearance?: ComboboxAppearance
  /** The accessible name when there is no visible `<label>`, such as in a table cell. */
  triggerLabel?: string
  /** A pick is being saved: the trigger shows a spinner and ignores presses, but keeps focus. */
  isSaving?: boolean
  /** Replaces the empty-state text. */
  emptyLabel?: string
  /** A footer button that starts creating a new option. */
  createAction?: ComboboxCreateAction
  /** A secondary footer button. */
  footerAction?: ComboboxFooterAction
  /** Overrides for any user-facing string. */
  labels?: Partial<ComboboxLabels>
  /** The trigger id; pair it with a `<label htmlFor>`. */
  id?: string
  /** Classes for the outer wrapper. */
  className?: string
}

/** A combobox over a bounded list (≲ 200 options) with accent- and script-insensitive search. Use `RemoteCombobox` for anything that grows. */
export function LocalCombobox({ options, value, values, multiple = false, onSelect, ...rest }: LocalComboboxProps) {
  const [searchTerm, setSearchTerm] = useState('')
  const index = useMemo(() => buildSearchIndex(options), [options])
  const visible = useMemo(() => searchOptions(index, searchTerm), [index, searchTerm])
  const selectedOptions = useMemo(
    () => (multiple ? options.filter((option) => values?.includes(option.value)) : []),
    [multiple, options, values],
  )
  const selectedLabel = options.find((option) => option.value === value)?.label

  return (
    <Combobox
      {...rest}
      options={visible}
      value={value}
      values={values}
      multiple={multiple}
      selectedLabel={selectedLabel}
      selectedOptions={selectedOptions}
      searchTerm={searchTerm}
      onSearchTermChange={setSearchTerm}
      onOpenChange={(open) => {
        if (!open) setSearchTerm('')
      }}
      onSelect={(option) => {
        onSelect(option)
        if (!multiple) setSearchTerm('')
      }}
    />
  )
}
