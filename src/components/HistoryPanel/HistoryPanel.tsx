import { LoaderCircle } from 'lucide-react'
import { useId, useLayoutEffect, useRef } from 'react'

import { SectionHeading } from '@/components/SectionHeading/SectionHeading'
import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils'

import { HistoryItem } from './HistoryItem'
import { DEFAULT_HISTORY_PANEL_LABELS, type HistoryPanelLabels } from './historyPanelLabels'
import { HistoryStatus } from './HistoryStatus'
import type { HistoryEntry } from './historyTypes'

const MOMENT_FORMAT = new Intl.DateTimeFormat(undefined, { dateStyle: 'medium', timeStyle: 'short' })

function formatMoment(occurredAt: string) {
  const date = new Date(occurredAt)
  if (Number.isNaN(date.getTime())) return occurredAt
  return MOMENT_FORMAT.format(date)
}

export interface HistoryPanelProps {
  /** The section's heading. Defaults to `labels.title`, "History". */
  title?: string
  /** The heading level that fits the page outline. */
  headingLevel?: 2 | 3
  /** The entries, newest first. Turn stored events into entries with `describeEvent`. */
  entries: readonly HistoryEntry[]
  /** The first page is loading. Shows placeholders while there are no entries. */
  isLoading?: boolean
  /** A human message for a failed load. With no entries it replaces the list. With entries they stay, it shows under them, and the button for earlier ones becomes "Try again". */
  error?: string
  /** Loads the first page again after it failed. The button then goes away, so focus moves to the heading. A failed later page is retried with `onLoadMore`. */
  onRetry?: () => void
  /** There are earlier entries to load. */
  hasMore?: boolean
  /** An earlier page is loading. The button shows a spinner and ignores presses, and keeps focus. */
  isLoadingMore?: boolean
  /** Loads the next page of earlier entries. Leave it out and there is no button. */
  onLoadMore?: () => void
  /** Turns an entry's ISO 8601 time into the text shown. Defaults to a medium date and short time in the reader's locale. */
  formatTime?: (occurredAt: string) => string
  /** Overrides for any user-facing string. */
  labels?: Partial<HistoryPanelLabels>
  /** Classes for the section. */
  className?: string
}

/** Who changed what, when, and why, in words: a list of entries, newest first, with earlier ones loaded on request. */
export function HistoryPanel({
  title,
  headingLevel = 2,
  entries,
  isLoading = false,
  error,
  onRetry,
  hasMore = false,
  isLoadingMore = false,
  onLoadMore,
  formatTime = formatMoment,
  labels,
  className,
}: HistoryPanelProps) {
  const merged = { ...DEFAULT_HISTORY_PANEL_LABELS, ...labels }
  const headingId = useId()
  const headingRef = useRef<HTMLHeadingElement>(null)
  const listRef = useRef<HTMLOListElement>(null)
  const countBeforeLoadRef = useRef<number>(undefined)
  const hasEntries = entries.length > 0

  useLayoutEffect(() => {
    const countBeforeLoad = countBeforeLoadRef.current
    if (countBeforeLoad == null || entries.length <= countBeforeLoad) return
    countBeforeLoadRef.current = undefined
    if (hasMore) return
    const { activeElement } = document
    if (activeElement != null && activeElement !== document.body) return
    const firstNew = listRef.current?.children[countBeforeLoad]?.firstElementChild
    if (firstNew instanceof HTMLElement) firstNew.focus()
  }, [entries.length, hasMore])

  const retry = () => {
    onRetry?.()
    headingRef.current?.focus()
  }

  const loadMore = () => {
    if (isLoadingMore) return
    countBeforeLoadRef.current = entries.length
    onLoadMore?.()
  }

  return (
    <section aria-labelledby={headingId} className={cn('grid gap-4', className)}>
      <SectionHeading id={headingId} headingRef={headingRef} title={title ?? merged.title} level={headingLevel} />
      {hasEntries && (
        <ol ref={listRef} aria-labelledby={headingId}>
          {entries.map((entry) => (
            <HistoryItem key={entry.id} entry={entry} formatTime={formatTime} labels={merged} />
          ))}
        </ol>
      )}
      <HistoryStatus
        error={error}
        onRetry={onRetry == null || hasEntries ? undefined : retry}
        isLoading={isLoading && !hasEntries}
        isEmpty={!hasEntries && !isLoading}
        labels={merged}
      />
      {hasEntries && hasMore && onLoadMore != null && (
        <Button
          type="button"
          variant="outline"
          aria-disabled={isLoadingMore || undefined}
          aria-busy={isLoadingMore || undefined}
          onClick={loadMore}
          className="justify-self-start aria-disabled:cursor-not-allowed aria-disabled:opacity-50"
        >
          {isLoadingMore && <LoaderCircle aria-hidden className="animate-spin motion-reduce:animate-none" />}
          {error == null ? merged.showEarlier : merged.retry}
        </Button>
      )}
    </section>
  )
}
