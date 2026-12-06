import { CircleAlert } from 'lucide-react'

import { Button } from '@/components/ui/button'
import { Skeleton } from '@/components/ui/skeleton'

const SKELETON_ROWS = [0, 1, 2]

export interface ComboboxStatusProps {
  /** A human message for a failed load. Takes precedence over every other state. */
  error?: string
  /** Called by the retry button shown with `error`. */
  onRetry?: () => void
  /** Label of the retry button. */
  retryLabel: string
  /** First load: shows skeleton rows. */
  isLoading: boolean
  /** No options to show once loading is done. */
  isEmpty: boolean
  /** Text for the empty state. */
  emptyText: string
}

/** The non-option states of a combobox list: error with retry, first-load skeletons, or empty. */
export function ComboboxStatus({ error, onRetry, retryLabel, isLoading, isEmpty, emptyText }: ComboboxStatusProps) {
  if (error != null) {
    return (
      <div className="grid gap-2 p-3 text-sm">
        <p className="flex items-start gap-2">
          <CircleAlert aria-hidden className="mt-0.5 size-4 shrink-0 text-destructive" />
          <span>{error}</span>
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
      <div className="grid gap-1 p-1">
        {SKELETON_ROWS.map((row) => (
          <Skeleton key={row} data-testid="combobox-skeleton" className="h-8 rounded-sm" />
        ))}
      </div>
    )
  }
  if (isEmpty) return <p className="py-6 text-center text-muted-foreground text-sm">{emptyText}</p>
  return null
}
