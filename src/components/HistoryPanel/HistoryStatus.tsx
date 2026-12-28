import { CircleAlert } from 'lucide-react'

import { Button } from '@/components/ui/button'
import { Skeleton } from '@/components/ui/skeleton'

import type { HistoryPanelLabels } from './historyPanelLabels'

const SKELETON_ENTRIES = [0, 1, 2]

export interface HistoryStatusProps {
  /** A human message for a failed load. Takes precedence over loading and empty. */
  error?: string
  /** Called by the retry button shown with `error`. Leave it out and there is no button. */
  onRetry?: () => void
  /** First load: shows placeholder entries. */
  isLoading: boolean
  /** Nothing to list once loading is done. */
  isEmpty: boolean
  /** Merged labels. */
  labels: HistoryPanelLabels
}

/** What stands in for or follows the entries: a failed load with a retry, placeholders on the first load, or the empty note. */
export function HistoryStatus({ error, onRetry, isLoading, isEmpty, labels }: HistoryStatusProps) {
  if (error != null) {
    return (
      <div className="grid justify-items-start gap-2 text-sm">
        <p role="alert" className="wrap-anywhere flex items-start gap-2">
          <CircleAlert aria-hidden className="mt-0.5 size-4 shrink-0 text-destructive" />
          {error}
        </p>
        {onRetry != null && (
          <Button type="button" variant="outline" onClick={onRetry}>
            {labels.retry}
          </Button>
        )}
      </div>
    )
  }
  if (isLoading) {
    return (
      <div role="status" aria-busy="true" className="grid gap-4">
        <span className="sr-only">{labels.loading}</span>
        {SKELETON_ENTRIES.map((entry) => (
          <div key={entry} aria-hidden data-testid="history-skeleton" className="grid gap-2 py-1">
            <Skeleton className="h-4 w-2/5 rounded-full motion-reduce:animate-none" />
            <Skeleton className="h-3.5 w-3/5 rounded-full motion-reduce:animate-none" />
            <Skeleton className="h-3.5 w-4/5 rounded-full motion-reduce:animate-none" />
          </div>
        ))}
      </div>
    )
  }
  if (isEmpty) {
    return (
      <p className="rounded-xl border border-dashed p-6 text-center text-muted-foreground text-sm">{labels.noChanges}</p>
    )
  }
  return null
}
