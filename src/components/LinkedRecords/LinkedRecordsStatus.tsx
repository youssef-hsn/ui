import { CircleAlert } from 'lucide-react'

import { Button } from '@/components/ui/button'
import { Skeleton } from '@/components/ui/skeleton'

const SKELETON_ROWS = [0, 1, 2]

export interface LinkedRecordsStatusProps {
  /** A human message for a failed load. Takes precedence over every other state. */
  error?: string
  /** Called by the retry button shown with `error`. */
  onRetry?: () => void
  /** Label of the retry button. */
  retryLabel: string
  /** First load: shows skeleton rows. */
  isLoading: boolean
  /** Text for the loading state, for screen readers. */
  loadingLabel: string
  /** Nothing is linked yet. */
  isEmpty: boolean
  /** Text for the empty state. */
  emptyText: string
}

/** The states of the list that are not rows: load failure with retry, first-load skeletons, or empty. */
export function LinkedRecordsStatus({
  error,
  onRetry,
  retryLabel,
  isLoading,
  loadingLabel,
  isEmpty,
  emptyText,
}: LinkedRecordsStatusProps) {
  if (error != null) {
    return (
      <div role="alert" className="grid gap-2 rounded-lg border p-4 text-sm">
        <p className="flex items-start gap-2">
          <CircleAlert aria-hidden className="mt-0.5 size-4 shrink-0 text-destructive" />
          <span className="wrap-anywhere min-w-0">{error}</span>
        </p>
        {onRetry != null && (
          <Button type="button" variant="ghost" size="sm" className="justify-self-start" onClick={onRetry}>
            {retryLabel}
          </Button>
        )}
      </div>
    )
  }
  if (isLoading) {
    return (
      <div aria-busy="true" className="grid gap-2">
        <span className="sr-only">{loadingLabel}</span>
        {SKELETON_ROWS.map((row) => (
          <Skeleton key={row} aria-hidden data-testid="linked-record-skeleton" className="h-14 rounded-lg motion-reduce:animate-none" />
        ))}
      </div>
    )
  }
  if (isEmpty) {
    return (
      <p className="rounded-lg border border-dashed px-4 py-6 text-center text-muted-foreground text-sm">{emptyText}</p>
    )
  }
  return null
}
