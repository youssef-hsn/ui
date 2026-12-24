import { CircleAlert } from 'lucide-react'

import { Button } from '@/components/ui/button'
import { Skeleton } from '@/components/ui/skeleton'

import type { QuickOpenLabels } from './quickOpenLabels'
import { RESULT_LIMIT } from './useQuickOpenResults'

export interface QuickOpenStatusProps {
  /** A human message for a failed search. Takes precedence over loading. */
  error?: string
  /** Called by the retry button shown with `error`. */
  onRetry: () => void
  /** First load: shows placeholder rows. */
  isLoading: boolean
  /** Merged labels. */
  labels: QuickOpenLabels
}

/** What stands in for the rows: placeholders on the first load, or a failed search with a retry. */
export function QuickOpenStatus({ error, onRetry, isLoading, labels }: QuickOpenStatusProps) {
  if (error != null) {
    return (
      <div className="m-auto grid max-w-md justify-items-center gap-3 p-6 text-sm">
        <p role="alert" className="flex items-start gap-2">
          <CircleAlert aria-hidden className="mt-0.5 size-4 shrink-0 text-destructive" />
          {error}
        </p>
        <Button type="button" variant="outline" onClick={onRetry}>
          {labels.retry}
        </Button>
      </div>
    )
  }
  if (!isLoading) return null
  return (
    <div className="min-h-0 overflow-hidden p-2">
      {Array.from({ length: RESULT_LIMIT }, (_, row) => (
        <div key={row} data-testid="quick-open-skeleton" className="flex min-h-14 items-center gap-3 px-3">
          <Skeleton className="size-10 shrink-0 rounded-full motion-reduce:animate-none" />
          <Skeleton className="h-4 w-2/5 rounded-full motion-reduce:animate-none" />
        </div>
      ))}
    </div>
  )
}
