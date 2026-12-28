import { useLayoutEffect, useMemo, useRef, useState } from 'react'

import { useOptionalOpenDraft } from '@/components/DraftStack/useOpenDraft'
import { useDebouncedValue } from '@/hooks/useDebouncedValue'

import { Combobox } from './Combobox'
import { DEFAULT_COMBOBOX_LABELS, type ComboboxLabels } from './comboboxLabels'
import type { ComboboxAppearance, ComboboxCreateDialogRenderer, ComboboxOption, ComboboxSource } from './comboboxTypes'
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
  /** Labels for values this field did not pick itself, such as an edit form's saved value or one a refresh changed. */
  initialOptions?: ComboboxOption[]
  /** Adds an "all" row that selects `undefined`. */
  allOption?: { label: string }
  /** Rows per page. */
  pageSize?: number
  /** Disables the combobox. */
  disabled?: boolean
  /** Trigger text when nothing is selected. */
  placeholder?: string
  /** How the trigger looks: an input-like field, a compact "Add …" button, or the value of a table cell. */
  appearance?: ComboboxAppearance
  /** The accessible name when there is no visible `<label>`, such as in a table cell. */
  triggerLabel?: string
  /** A pick is being saved: the trigger shows a spinner and ignores presses, but keeps focus. */
  isSaving?: boolean
  /** Marks rows that cannot be picked right now and says why, such as "Added" for a record already in the list. */
  getDisabledReason?: (option: ComboboxOption) => string | undefined
  /** Replaces the empty-state text. */
  emptyLabel?: string
  /** Overrides for any user-facing string. */
  labels?: Partial<ComboboxLabels>
  /** The trigger id; pair it with a `<label htmlFor>`. */
  id?: string
  /** Classes for the outer wrapper. */
  className?: string
  /** Footer label for inline create, such as "New customer". Needs `renderCreateDialog`. */
  createLabel?: string
  /** Renders the create dialog. Inside a draft workspace it opens as a child draft; otherwise as a nested dialog. */
  renderCreateDialog?: ComboboxCreateDialogRenderer
}

/** A combobox over a server-backed source with debounced, cancellable, paged search and optional inline create. Blocked while its source is disabled. */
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
  createLabel,
  renderCreateDialog,
  getDisabledReason,
  ...rest
}: RemoteComboboxProps<T>) {
  const labels = { ...DEFAULT_COMBOBOX_LABELS, ...labelOverrides }
  const [searchTerm, setSearchTerm] = useState('')
  const debouncedTerm = useDebouncedValue(searchTerm, SEARCH_DEBOUNCE_MS)
  const result = useComboboxOptions(source, debouncedTerm.trim(), pageSize)
  const { remember, resolve } = useRememberedOptions(initialOptions)
  const isBlocked = source.enabled === false
  const openDraft = useOptionalOpenDraft()
  const triggerRef = useRef<HTMLButtonElement>(null)
  const [pendingCreate, setPendingCreate] = useState<{ term: string } | null>(null)

  const options = useMemo(
    () =>
      getDisabledReason == null
        ? result.options
        : result.options.map((option) => ({ ...option, disabledReason: getDisabledReason(option) ?? option.disabledReason })),
    [result.options, getDisabledReason],
  )

  const restoreFocus = () => requestAnimationFrame(() => triggerRef.current?.focus())

  const handleSelect = (option: ComboboxOption | undefined) => {
    if (option != null) remember(option)
    if (!multiple) setSearchTerm('')
    onSelect(option)
  }

  const handleCreated = (option: ComboboxOption) => {
    remember(option)
    setSearchTerm('')
    onSelect(option)
    restoreFocus()
  }
  const onCreatedRef = useRef(handleCreated)
  useLayoutEffect(() => {
    onCreatedRef.current = handleCreated
  })
  useLayoutEffect(
    () => () => {
      onCreatedRef.current = () => {}
    },
    [],
  )

  const canCreate = createLabel != null && renderCreateDialog != null && !disabled && !isBlocked
  const startCreate = () => {
    if (renderCreateDialog == null) return
    const term = searchTerm.trim()
    if (openDraft == null) {
      setPendingCreate({ term })
      return
    }
    openDraft({
      summary: term || undefined,
      render: (close) =>
        renderCreateDialog({
          searchTerm: term,
          onCreated: (option) => {
            onCreatedRef.current(option)
            close()
          },
          onCancel: () => {
            close()
            restoreFocus()
          },
        }),
    })
  }

  const selectedOptions = multiple
    ? values.map((item) => resolve(item, result.options)).filter((option) => option != null)
    : []

  return (
    <>
    <Combobox
      {...rest}
      triggerRef={triggerRef}
      createAction={canCreate ? { label: createLabel, onTrigger: startCreate } : undefined}
      labels={labelOverrides}
      options={options}
      value={value}
      values={values}
      multiple={multiple}
      searchTerm={searchTerm}
      onSearchTermChange={setSearchTerm}
      onOpenChange={(open) => {
        if (!open) setSearchTerm('')
      }}
      onSelect={handleSelect}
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
    {pendingCreate != null &&
      renderCreateDialog?.({
        searchTerm: pendingCreate.term,
        onCreated: (option) => {
          setPendingCreate(null)
          handleCreated(option)
        },
        onCancel: () => {
          setPendingCreate(null)
          restoreFocus()
        },
      })}
    </>
  )
}
