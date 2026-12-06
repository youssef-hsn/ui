import { useState } from 'react'

import { useDebouncedValue } from '@/hooks/useDebouncedValue'

import { Combobox } from './Combobox'
import { DEFAULT_COMBOBOX_LABELS, type ComboboxLabels } from './comboboxLabels'
import type { ComboboxOption, ComboboxSource } from './comboboxTypes'
import { useComboboxOptions } from './useComboboxOptions'
import { useRememberedOptions } from './useRememberedOptions'

export const SEARCH_DEBOUNCE_MS = 300

export interface RemoteComboboxProps<T> {
  /** The server-backed source. Define it at module scope or memoize it so `toOption` stays stable. */
  source: ComboboxSource<T>
  /** The selected value in single mode. */
  value?: string
  /** The selected values in multiple mode. */
  values?: string[]
  /** Allows several picks; the popover stays open after each one. */
  multiple?: boolean
  /** Called with the picked option, `undefined` for the "all" row, or a chip's option on remove. */
  onSelect: (option: ComboboxOption | undefined) => void
  /** Labels for values selected before this field mounted, such as an edit form's saved value. */
  initialOptions?: ComboboxOption[]
  /** Adds an "all" row that selects `undefined`. */
  allOption?: { label: string }
  /** Rows per page. */
  pageSize?: number
  /** Disables the combobox. */
  disabled?: boolean
  /** Trigger text when nothing is selected. */
  placeholder?: string
  /** Replaces the empty-state text. */
  emptyLabel?: string
  /** Overrides for any user-facing string. */
  labels?: Partial<ComboboxLabels>
  /** The trigger id; pair it with a `<label htmlFor>`. */
  id?: string
  /** Classes for the outer wrapper. */
  className?: string
}

/** A combobox over a server-backed source with debounced, cancellable, paged search. Blocked while its source is disabled. */
export function RemoteCombobox<T>({
  source,
  value,
  values = [],
  multiple = false,
  onSelect,
  initialOptions = [],
  pageSize,
  disabled = false,
  labels: labelOverrides,
  ...rest
}: RemoteComboboxProps<T>) {
  const labels = { ...DEFAULT_COMBOBOX_LABELS, ...labelOverrides }
  const [searchTerm, setSearchTerm] = useState('')
  const debouncedTerm = useDebouncedValue(searchTerm, SEARCH_DEBOUNCE_MS)
  const result = useComboboxOptions(source, debouncedTerm.trim(), pageSize)
  const { remember, resolve } = useRememberedOptions(initialOptions)
  const isBlocked = source.enabled === false

  const selectedOptions = multiple
    ? values.map((item) => resolve(item, result.options)).filter((option) => option != null)
    : []

  return (
    <Combobox
      {...rest}
      labels={labelOverrides}
      options={result.options}
      value={value}
      values={values}
      multiple={multiple}
      searchTerm={searchTerm}
      onSearchTermChange={setSearchTerm}
      onOpenChange={(open) => {
        if (!open) setSearchTerm('')
      }}
      onSelect={(option) => {
        if (option != null) remember(option)
        if (!multiple) setSearchTerm('')
        onSelect(option)
      }}
      selectedLabel={value != null ? resolve(value, result.options)?.label : undefined}
      selectedOptions={selectedOptions}
      totalCount={result.totalCount}
      hasMore={result.hasMore}
      onLoadMore={result.loadMore}
      isLoading={result.isLoading}
      isLoadingMore={result.isLoadingMore}
      isRefreshing={result.isRefreshing}
      error={result.error}
      onRetry={result.retry}
      disabled={disabled || isBlocked}
      blockedHint={isBlocked && source.blockedBy != null ? labels.selectFirst(source.blockedBy) : undefined}
    />
  )
}
