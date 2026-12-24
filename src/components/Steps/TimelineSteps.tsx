import { cn } from '@/lib/utils'

import { StepLabel } from './StepLabel'
import { StepMarker } from './StepMarker'
import type { StepsLayoutProps } from './stepsLayout'
import { StepTarget } from './StepTarget'

/** Steps down the page, with room beside each for a description or its fields. */
export function TimelineSteps({ items, label, labels, onStepSelect }: StepsLayoutProps) {
  return (
    <ol role="list" aria-label={label} className="grid w-full">
      {items.map((item) => (
        <li key={item.step.id} className="group/item relative grid gap-1 pb-6 last:pb-0">
          <span
            aria-hidden
            className={cn(
              'absolute start-4 top-10 bottom-1 w-0.5 -translate-x-1/2 rounded-full transition-colors duration-200 ease-out group-last/item:hidden motion-reduce:transition-none rtl:translate-x-1/2',
              item.status === 'complete' ? 'bg-primary' : 'bg-border',
            )}
          />
          <StepTarget
            item={item}
            labels={labels}
            onStepSelect={onStepSelect}
            className="flex min-h-9 w-fit items-center gap-3 rounded-full pe-2"
          >
            <StepMarker item={item} />
            <StepLabel item={item} labels={labels} />
          </StepTarget>
          {item.step.description != null && <p className="ps-11 text-muted-foreground text-sm">{item.step.description}</p>}
          {item.step.content != null && <div className="ps-11 pt-1">{item.step.content}</div>}
        </li>
      ))}
    </ol>
  )
}
