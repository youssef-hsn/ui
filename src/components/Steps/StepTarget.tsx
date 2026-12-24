import { type ReactNode, useRef } from 'react'

import { HintTooltip } from '@/components/HintTooltip/HintTooltip'
import { cn } from '@/lib/utils'

import type { StepsLabels } from './stepsLabels'
import type { StepItem } from './stepTypes'

type Props = {
  item: StepItem
  labels: StepsLabels
  onStepSelect?: (index: number) => void
  className?: string
  children: ReactNode
}

const isLabelHidden = (target: HTMLElement | null) => {
  const label = target?.querySelector<HTMLElement>('[data-step-label]')
  return label != null && label.offsetWidth <= 1
}

/** A button when steps can be pressed, plain content otherwise. The current step stays a button that does nothing, so going to it never drops focus. */
export function StepTarget({ item: { step, index, status, isSelectable }, labels, onStepSelect, className, children }: Props) {
  const ref = useRef<HTMLButtonElement>(null)
  const isCurrent = status === 'current'
  const ariaCurrent = isCurrent ? 'step' : undefined
  const content = (
    <>
      {children}
      {status === 'complete' && <span className="sr-only">, {labels.completed}</span>}
      {step.hasError && <span className="sr-only">, {labels.needsAttention}</span>}
    </>
  )

  if (onStepSelect == null || (!isSelectable && !isCurrent)) {
    return (
      <div aria-current={ariaCurrent} className={className}>
        {content}
      </div>
    )
  }

  return (
    <HintTooltip hint={step.label} canOpen={() => isLabelHidden(ref.current)}>
      <button
        ref={ref}
        type="button"
        aria-current={ariaCurrent}
        aria-disabled={isCurrent || undefined}
        onClick={() => {
          if (isSelectable) onStepSelect(index)
        }}
        className={cn(
          'outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50',
          isSelectable ? 'group cursor-pointer' : 'cursor-default',
          className,
        )}
      >
        {content}
      </button>
    </HintTooltip>
  )
}
