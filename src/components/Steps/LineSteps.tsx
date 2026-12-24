import { cn } from '@/lib/utils'

import { StepLabel } from './StepLabel'
import { StepMarker } from './StepMarker'
import { type StepsLayoutProps, stepBreakpoints } from './stepsLayout'
import { StepTarget } from './StepTarget'

/** Numbered circles joined by a line that fills as the person moves on. */
export function LineSteps({ items, label, labels, onStepSelect }: StepsLayoutProps) {
  const breakpoints = stepBreakpoints(items.length)
  return (
    <ol role="list" aria-label={label} className="flex w-full items-center">
      {items.map((item) => (
        <li key={item.step.id} className={cn('flex items-center', item.index > 0 && 'flex-auto')}>
          {item.index > 0 && (
            <span aria-hidden className="mx-2 h-0.5 min-w-4 flex-1 overflow-hidden rounded-full bg-border forced-colors:bg-[GrayText]">
              <span
                className={cn(
                  'block h-full origin-left bg-primary forced-colors:bg-[Highlight] transition-transform duration-200 ease-out motion-reduce:transition-none rtl:origin-right',
                  item.status === 'upcoming' ? 'scale-x-0' : 'scale-x-100',
                )}
              />
            </span>
          )}
          <StepTarget
            item={item}
            labels={labels}
            onStepSelect={onStepSelect}
            className="flex min-h-9 min-w-9 items-center justify-center gap-2.5 rounded-full"
          >
            <StepMarker item={item} />
            <StepLabel item={item} labels={labels} isClamped className={item.status === 'current' ? undefined : breakpoints.labels} />
          </StepTarget>
        </li>
      ))}
    </ol>
  )
}
