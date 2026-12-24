import { cn } from '@/lib/utils'

import { StepLabel } from './StepLabel'
import { stepBreakpoints, type StepsLayoutProps } from './stepsLayout'
import { StepTarget } from './StepTarget'

const FILL = { complete: 'scale-x-100', current: 'scale-x-50', upcoming: 'scale-x-0' }

/** One bar split into equal parts: finished parts are full and the current one is half full. Quieter than circles, for flows where the order is obvious. */
export function SegmentSteps({ items, label, labels, onStepSelect }: StepsLayoutProps) {
  const breakpoints = stepBreakpoints(items.length)
  return (
    <ol role="list" aria-label={label} className="flex w-full gap-1.5">
      {items.map((item) => (
        <li key={item.step.id} className="min-w-0 flex-1">
          <StepTarget
            item={item}
            labels={labels}
            onStepSelect={onStepSelect}
            className="grid min-h-9 w-full content-start gap-2 rounded-md pt-1.5"
          >
            <span
              aria-hidden
              className="h-1.5 overflow-hidden rounded-full bg-border group-hover:ring-[3px] group-hover:ring-primary/25 forced-colors:bg-[GrayText]"
            >
              <span
                className={cn(
                  'block h-full origin-left transition-transform duration-200 ease-out forced-colors:bg-[Highlight] motion-reduce:transition-none rtl:origin-right',
                  item.step.hasError ? 'bg-destructive' : 'bg-primary',
                  item.step.hasError && item.status !== 'current' ? 'scale-x-100' : FILL[item.status],
                )}
              />
            </span>
            <StepLabel item={item} labels={labels} isClamped className={item.status === 'current' ? undefined : breakpoints.labels} />
          </StepTarget>
        </li>
      ))}
    </ol>
  )
}
