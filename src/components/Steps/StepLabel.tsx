import { cn } from '@/lib/utils'

import type { StepsLabels } from './stepsLabels'
import type { StepItem } from './stepTypes'

type Props = {
  item: StepItem
  labels: StepsLabels
  isClamped?: boolean
  className?: string
}

/** A step's name, with "Optional" under it when it can be skipped. */
export function StepLabel({ item: { step, status }, labels, isClamped = false, className }: Props) {
  return (
    <span data-step-label className={cn('text-start', className)}>
      <span
        className={cn(
          'block pe-1.5 font-medium text-sm underline-offset-4 transition-colors duration-200 ease-out group-hover:underline motion-reduce:transition-none',
          status === 'upcoming' ? 'text-muted-foreground' : 'text-foreground',
          step.hasError && 'text-destructive',
          isClamped && 'line-clamp-2 max-w-36',
        )}
      >
        {step.label}
      </span>
      {step.isOptional && <span className="block text-muted-foreground text-xs">{labels.optional}</span>}
    </span>
  )
}
