import { Check, Loader2 } from 'lucide-react'
import { type Ref, useId, useState } from 'react'

import { Command, CommandGroup, CommandInput, CommandItem, CommandList } from '@/components/ui/command'
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover'
import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/ui/tooltip'
import { cn } from '@/lib/utils'

import { ComboboxChips } from './ComboboxChips'
import { ComboboxFooter } from './ComboboxFooter'
import { DEFAULT_COMBOBOX_LABELS, type ComboboxLabels } from './comboboxLabels'
import { ComboboxOptionRow } from './ComboboxOptionRow'
import { ComboboxStatus } from './ComboboxStatus'
import { ComboboxTrigger } from './ComboboxTrigger'
import type { ComboboxAppearance, ComboboxCreateAction, ComboboxFooterAction, ComboboxOption } from './comboboxTypes'

const ALL_VALUE = '__combobox_all'

export interface ComboboxProps {
  /** The options to render, already searched and paged by the owner. Rendered as given; never filtered here. */
  options: ComboboxOption[]
  /** The selected value in single mode. */
  value?: string
  /** The selected values in multiple mode. */
  values?: string[]
  /** Allows several picks; the popover stays open after each one. */
  multiple?: boolean
  /** Called with the picked option, with `undefined` for the "all" row, or with a chip's option on remove. */
  onSelect: (option: ComboboxOption | undefined) => void
  /** Called whenever the popover opens or closes. */
  onOpenChange?: (open: boolean) => void
  /** The search box text, owned by the caller. */
  searchTerm: string
  /** Called on every keystroke in the search box. */
  onSearchTermChange: (next: string) => void
  /** Total matches on the server, used for the "Load more (n left)" count. */
  totalCount?: number
  /** Whether another page exists. */
  hasMore?: boolean
  /** Loads the next page. */
  onLoadMore?: () => void
  /** Shows a spinner on the load-more button. */
  isLoadingMore?: boolean
  /** First load: shows skeleton rows instead of options. */
  isLoading?: boolean
  /** Background refresh: keeps rows visible with a spinner in the search box and `aria-busy` on the list. */
  isRefreshing?: boolean
  /** A human message for a failed load. */
  error?: string
  /** Retries a failed load. */
  onRetry?: () => void
  /** Adds an "all" row that selects `undefined`. */
  allOption?: { label: string }
  /** Trigger text for the selected value when its option isn't in `options`. */
  selectedLabel?: string
  /** Picked options rendered as removable chips in multiple mode. */
  selectedOptions?: ComboboxOption[]
  /** Disables the combobox. With `blockedHint`, it stays focusable and explains why. */
  disabled?: boolean
  /** Explains which parent field to fill first; turns `disabled` into a blocked state. */
  blockedHint?: string
  /** Trigger text when nothing is selected. With `appearance="action"`, the button's text. */
  placeholder?: string
  /** How the trigger looks: an input-like field, a compact "Add …" button, or the value of a table cell. */
  appearance?: ComboboxAppearance
  /** The accessible name when there is no visible `<label>`, such as in a table cell. The current value is added to it. */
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
  /** A ref to the trigger button, for returning focus. */
  triggerRef?: Ref<HTMLButtonElement>
  /** The trigger id; pair it with a `<label htmlFor>`. */
  id?: string
  /** Classes for the outer wrapper. */
  className?: string
}

/** The presentational combobox: a trigger, a modal popover with search, options, status rows, a footer, and chips. Owns only its open state. */
export function Combobox({
  options,
  value,
  values = [],
  multiple = false,
  onSelect,
  onOpenChange,
  searchTerm,
  onSearchTermChange,
  totalCount = 0,
  hasMore = false,
  onLoadMore,
  isLoadingMore = false,
  isLoading = false,
  isRefreshing = false,
  error,
  onRetry,
  allOption,
  selectedLabel,
  selectedOptions = [],
  disabled = false,
  blockedHint,
  placeholder,
  appearance = 'field',
  triggerLabel,
  isSaving = false,
  emptyLabel,
  createAction,
  footerAction,
  labels: labelOverrides,
  triggerRef,
  id,
  className,
}: ComboboxProps) {
  const labels = { ...DEFAULT_COMBOBOX_LABELS, ...labelOverrides }
  const [isOpen, setIsOpen] = useState(false)
  const generatedID = useId()
  const hintID = `${id ?? generatedID}-hint`
  const isBlocked = disabled && blockedHint != null
  const term = searchTerm.trim()
  const remaining = Math.max(totalCount - options.length, 0)

  const handleOpenChange = (open: boolean) => {
    if (open && (disabled || isSaving)) return
    setIsOpen(open)
    onOpenChange?.(open)
  }

  const pick = (option: ComboboxOption | undefined) => {
    onSelect(option)
    if (!multiple) handleOpenChange(false)
  }

  const runAndClose = (action: { onTrigger: () => void } | undefined) => {
    if (action == null) return
    action.onTrigger()
    handleOpenChange(false)
  }

  const isPicked = (optionValue: string) => (multiple ? values.includes(optionValue) : value === optionValue)
  const hasSelection = multiple ? values.length > 0 : Boolean(value)

  const triggerText = () => {
    if (multiple) return hasSelection ? labels.selectedCount(values.length) : (placeholder ?? labels.placeholder)
    if (!value) return allOption?.label ?? placeholder ?? labels.placeholder
    const fallback = isLoading || isRefreshing ? labels.loading : labels.unresolved
    return selectedLabel ?? options.find((option) => option.value === value)?.label ?? fallback
  }

  const trigger = (
    <ComboboxTrigger
      id={id}
      ref={triggerRef}
      text={triggerText()}
      isEmpty={!hasSelection}
      isBlocked={isBlocked}
      isOpen={isOpen}
      appearance={appearance}
      isSaving={isSaving}
      label={triggerLabel}
      disabled={disabled && !isBlocked}
      aria-describedby={isBlocked ? hintID : undefined}
    />
  )

  return (
    <div className={cn('grid w-full min-w-0 grid-cols-[minmax(0,1fr)] gap-1.5', appearance === 'action' && 'w-auto', className)}>
      <Popover modal open={isOpen} onOpenChange={handleOpenChange}>
        {isBlocked ? (
          <Tooltip>
            <TooltipTrigger asChild>
              <PopoverTrigger asChild>{trigger}</PopoverTrigger>
            </TooltipTrigger>
            <TooltipContent>{blockedHint}</TooltipContent>
          </Tooltip>
        ) : (
          <PopoverTrigger asChild>{trigger}</PopoverTrigger>
        )}
        <PopoverContent
          align={appearance === 'action' ? 'end' : 'start'}
          aria-label={labels.search}
          className={cn(
            'overflow-hidden p-0',
            appearance === 'field'
              ? 'w-(--radix-popover-trigger-width)'
              : 'w-80 max-w-(--radix-popover-content-available-width)',
          )}
        >
          <Command shouldFilter={false}>
            <div className="relative">
              <CommandInput
                value={searchTerm}
                onValueChange={onSearchTermChange}
                placeholder={labels.search}
                aria-label={labels.search}
                className="pe-6"
              />
              {isRefreshing && (
                <Loader2
                  aria-hidden
                  className="-translate-y-1/2 absolute end-3 top-1/2 size-4 animate-spin text-muted-foreground motion-reduce:animate-none"
                />
              )}
            </div>
            <CommandList aria-busy={isRefreshing || isLoading || undefined}>
              {allOption != null && (
                <CommandGroup className="border-b">
                  <CommandItem value={ALL_VALUE} onSelect={() => pick(undefined)}>
                    <Check aria-hidden className={cn('size-4', hasSelection ? 'opacity-0' : 'opacity-100')} />
                    <span>{allOption.label}</span>
                  </CommandItem>
                </CommandGroup>
              )}
              {error == null && !isLoading && options.length > 0 && (
                <CommandGroup>
                  {options.map((option) => (
                    <ComboboxOptionRow
                      key={option.value}
                      option={option}
                      isPicked={isPicked(option.value)}
                      onPick={pick}
                    />
                  ))}
                </CommandGroup>
              )}
            </CommandList>
            <ComboboxStatus
              error={error}
              onRetry={onRetry}
              retryLabel={labels.retry}
              isLoading={isLoading}
              isEmpty={options.length === 0}
              emptyText={emptyLabel ?? (term ? labels.noResultsFor(term) : labels.noResults)}
            />
          </Command>
          <ComboboxFooter
            loadMoreLabel={hasMore ? labels.loadMore(remaining) : undefined}
            isLoadingMore={isLoadingMore}
            onLoadMore={onLoadMore}
            loadingMoreLabel={labels.loadingMore}
            createLabel={createAction != null ? (term ? labels.createNamed(term) : createAction.label) : undefined}
            onCreate={() => runAndClose(createAction)}
            footerAction={footerAction}
            onFooterAction={() => runAndClose(footerAction)}
          />
        </PopoverContent>
      </Popover>

      {multiple && (
        <ComboboxChips options={selectedOptions} onRemove={onSelect} removeLabel={labels.remove} disabled={disabled} />
      )}

      {isBlocked && (
        <span id={hintID} className="sr-only">
          {blockedHint}
        </span>
      )}
    </div>
  )
}
