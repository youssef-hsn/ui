import { CircleAlert } from 'lucide-react'
import { type KeyboardEvent, type RefObject, useEffect, useId, useRef, useState } from 'react'

import { getErrorMessage } from '@/lib/errorMessage'
import { cn } from '@/lib/utils'

import type { QuickOpenLabels } from './quickOpenLabels'
import { QuickOpenRow } from './QuickOpenRow'
import { QuickOpenSearch } from './QuickOpenSearch'
import { QuickOpenStatus } from './QuickOpenStatus'
import type { QuickOpenSource } from './quickOpenTypes'
import { type QuickOpenResult, useQuickOpenResults } from './useQuickOpenResults'

const REFUSAL_BANNER_CLASS =
  'mx-2 mt-2 flex shrink-0 items-start gap-2 rounded-md border border-destructive/30 bg-destructive/10 px-3 py-2 text-sm'

export interface QuickOpenPanelProps<T> {
  /** Hint in the search box, and its accessible name. */
  placeholder: string
  /** Where the rows come from. */
  source: QuickOpenSource<T>
  /** Opens the chosen record. */
  onSelect: (record: T) => void | Promise<unknown>
  /** Called once a choice has gone through. */
  onClose: () => void
  /** When the choice that is going through was made, so the dialog knows how long it has been locked. */
  openingSinceRef: RefObject<number | undefined>
  /** Merged labels. */
  labels: QuickOpenLabels
}

/** The search box and its results. It lives only while the dialog is open, so every opening starts empty. */
export function QuickOpenPanel<T>({
  placeholder,
  source,
  onSelect,
  onClose,
  openingSinceRef,
  labels,
}: QuickOpenPanelProps<T>) {
  const listID = useId()
  const searchRef = useRef<HTMLInputElement>(null)
  const listRef = useRef<HTMLUListElement>(null)
  const [searchText, setSearchText] = useState('')
  const [highlightedID, setHighlightedID] = useState<string>()
  const [openingID, setOpeningID] = useState<string>()
  const [refusal, setRefusal] = useState<{ id: string; message: string }>()
  const { results, searchTerm, isCurrent, isLoading, isBusy, error, retry } = useQuickOpenResults(source, searchText)

  const highlightedIndex = Math.max(
    0,
    results.findIndex(({ item }) => item.id === highlightedID),
  )
  const highlighted = results[highlightedIndex]
  const opening = results.find(({ item }) => item.id === openingID)
  const isRefusedListed = results.some(({ item }) => item.id === refusal?.id)
  const hasResults = results.length > 0
  const isEmpty = !hasResults && isCurrent && !isLoading && error == null
  const rowID = (id: string) => `${listID}-${id}`

  useEffect(
    () => () => {
      openingSinceRef.current = undefined
    },
    [openingSinceRef],
  )

  const moveHighlight = (step: 1 | -1) => {
    if (!hasResults) return
    const { id } = results[(highlightedIndex + step + results.length) % results.length].item
    setHighlightedID(id)
    document.getElementById(rowID(id))?.scrollIntoView({ block: 'nearest' })
  }

  const choose = async ({ record, item }: QuickOpenResult<T>) => {
    if (!isCurrent || openingID != null) return
    const openingSince = Date.now()
    openingSinceRef.current = openingSince
    const isStillOpen = () => openingSinceRef.current === openingSince
    try {
      const result = onSelect(record)
      if (result instanceof Promise) {
        setOpeningID(item.id)
        await result
      }
      if (isStillOpen()) onClose()
    } catch (reason) {
      setRefusal({ id: item.id, message: getErrorMessage(reason) })
    } finally {
      if (isStillOpen()) openingSinceRef.current = undefined
      setOpeningID(undefined)
    }
  }

  const handleSearch = (text: string) => {
    setSearchText(text)
    setHighlightedID(undefined)
    setRefusal(undefined)
    listRef.current?.scrollTo({ top: 0 })
  }

  const handleKeyDown = (event: KeyboardEvent) => {
    if (event.nativeEvent.isComposing) return
    if (event.key === 'ArrowDown') moveHighlight(1)
    if (event.key === 'ArrowUp') moveHighlight(-1)
    if (event.key === 'Enter' && !event.repeat && highlighted != null) void choose(highlighted)
  }

  const handleRetry = () => {
    searchRef.current?.focus()
    retry()
  }

  const statusText = () => {
    if (opening != null) return labels.opening(opening.item.label)
    if (isEmpty) return searchTerm === '' ? labels.noResults : labels.noResultsFor(searchTerm)
    return isLoading || !isCurrent ? labels.loading : ''
  }

  return (
    <>
      <QuickOpenSearch
        ref={searchRef}
        aria-label={placeholder}
        aria-expanded={hasResults}
        aria-controls={hasResults ? listID : undefined}
        aria-activedescendant={highlighted && rowID(highlighted.item.id)}
        placeholder={placeholder}
        value={searchText}
        readOnly={openingID != null}
        onChange={(event) => handleSearch(event.target.value)}
        onKeyDown={handleKeyDown}
        isBusy={isBusy}
        closeLabel={labels.close}
      />
      {refusal != null && openingID == null && (
        <p role="alert" className={isRefusedListed ? 'sr-only' : REFUSAL_BANNER_CLASS}>
          <CircleAlert aria-hidden className="mt-0.5 size-4 shrink-0 text-destructive" />
          {refusal.message}
        </p>
      )}
      <p role="status" className={cn(isEmpty ? 'm-auto p-6 text-center text-muted-foreground' : 'sr-only')}>
        {statusText()}
      </p>
      <QuickOpenStatus error={error} onRetry={handleRetry} isLoading={isLoading} labels={labels} />
      {hasResults && (
        <ul
          ref={listRef}
          id={listID}
          role="listbox"
          aria-label={labels.results}
          aria-busy={!isCurrent || undefined}
          onMouseDown={(event) => event.preventDefault()}
          className="min-h-0 scroll-py-2 overflow-y-auto overscroll-contain p-2"
        >
          {results.map((result) => (
            <QuickOpenRow
              key={result.item.id}
              id={rowID(result.item.id)}
              item={result.item}
              isHighlighted={result === highlighted}
              isOpening={result === opening}
              refusal={result.item.id === refusal?.id ? refusal.message : undefined}
              onHighlight={() => setHighlightedID(result.item.id)}
              onChoose={() => void choose(result)}
            />
          ))}
        </ul>
      )}
    </>
  )
}
