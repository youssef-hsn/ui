import { Check, TriangleAlert } from 'lucide-react'

import { cn } from '@/lib/utils'

import type { StepItem } from './stepTypes'

/** A step's circle: its number, a check once done, or a warning when it needs fixing. */
export function StepMarker({ item: { step, index, status } }: { item: StepItem }) {
  const isDone = status === 'complete'
  const tone = step.hasError
    ? 'border-destructive bg-destructive/10 text-destructive'
    : {
        complete: 'border-primary bg-primary text-primary-foreground',
        current: 'border-primary bg-primary/5 text-foreground',
        upcoming: 'bg-background text-muted-foreground',
      }[status]

  return (
    <span
      aria-hidden
      className={cn(
        'corner-round grid size-8 shrink-0 place-items-center rounded-full border font-semibold text-sm tabular-nums transition-colors duration-200 ease-out motion-reduce:transition-none',
        tone,
        'group-hover:ring-[3px] group-hover:ring-primary/25',
        status === 'current' && 'ring-[3px] ring-primary/15',
        step.hasError && 'ring-destructive/15 group-hover:ring-destructive/25',
      )}
    >
      {step.hasError && <TriangleAlert className="size-4 text-current" />}
      {!step.hasError && (isDone ? <Check className="size-4 text-current" /> : (index + 1).toLocaleString())}
    </span>
  )
}
