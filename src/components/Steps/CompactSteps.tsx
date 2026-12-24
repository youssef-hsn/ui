import { ChevronDown } from 'lucide-react'

import { ProgressCount } from '@/components/ProgressCount/ProgressCount'
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '@/components/ui/dropdown-menu'

import { StepLabel } from './StepLabel'
import { StepMarker } from './StepMarker'
import type { StepsLayoutProps } from './stepsLayout'

/** One line for small spaces: where you are, what this step is, and what comes next. Opens the full list when steps can be pressed. */
export function CompactSteps({ items, label, labels, onStepSelect }: StepsLayoutProps) {
  const total = items.length
  const currentItem = items.find((item) => item.status === 'current')
  const errorItem = currentItem?.step.hasError ? currentItem : items.find((item) => item.step.hasError)
  const completeCount = items.filter((item) => item.status === 'complete' && !item.step.hasError).length
  const isAllDone = completeCount === total
  const nextItem = currentItem == null ? items.find((item) => item.status === 'upcoming') : items[currentItem.index + 1]
  const nextText = nextItem == null ? labels.lastStep : labels.next(nextItem.step.label)

  const summary = (
    <>
      <span aria-hidden>
        <ProgressCount
          variant="ring"
          size="md"
          value={currentItem == null ? completeCount : currentItem.index + 1}
          total={total}
          isPosition={currentItem != null}
          tone={errorItem != null ? 'danger' : undefined}
        />
      </span>
      <span className="grid min-w-0 text-start">
        <span className="truncate font-medium text-sm">
          {currentItem != null && <span className="sr-only">{labels.position(currentItem.index + 1, total)}: </span>}
          {currentItem?.step.label ?? (isAllDone ? labels.allDone : label)}
        </span>
        {errorItem != null && (
          <span className="text-destructive text-xs">
            {errorItem === currentItem ? labels.needsAttention : labels.needsAttentionIn(errorItem.step.label)}
          </span>
        )}
        {errorItem == null && !isAllDone && (
          <span className="truncate text-muted-foreground text-xs">
            {currentItem?.step.isOptional && `${labels.optional} · `}
            {nextText}
          </span>
        )}
      </span>
    </>
  )

  if (onStepSelect == null) {
    return (
      <div role="group" aria-label={label} className="flex items-center gap-3">
        {summary}
      </div>
    )
  }

  return (
    <DropdownMenu>
      <DropdownMenuTrigger className="flex w-full cursor-pointer items-center gap-3 rounded-lg p-1 outline-none transition-colors duration-150 ease-out hover:bg-accent focus-visible:ring-[3px] focus-visible:ring-ring/50 motion-reduce:transition-none">
        {summary}
        <ChevronDown aria-hidden className="ms-auto me-2 size-4 shrink-0 text-muted-foreground" />
      </DropdownMenuTrigger>
      <DropdownMenuContent align="start" className="w-(--radix-dropdown-menu-trigger-width) min-w-56">
        {items.map((item) => (
          <DropdownMenuItem
            key={item.step.id}
            disabled={!item.isSelectable && item.status !== 'current'}
            aria-current={item.status === 'current' ? 'step' : undefined}
            onSelect={() => {
              if (item.isSelectable) onStepSelect(item.index)
            }}
            className="group gap-3"
          >
            <StepMarker item={item} />
            <StepLabel item={item} labels={labels} />
            {item.status === 'complete' && <span className="sr-only">, {labels.completed}</span>}
            {item.step.hasError && <span className="sr-only">, {labels.needsAttention}</span>}
          </DropdownMenuItem>
        ))}
      </DropdownMenuContent>
    </DropdownMenu>
  )
}
