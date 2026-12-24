import { cn } from '@/lib/utils'

import { CompactSteps } from './CompactSteps'
import { LineSteps } from './LineSteps'
import { SegmentSteps } from './SegmentSteps'
import { DEFAULT_STEPS_LABELS, type StepsLabels } from './stepsLabels'
import { stepBreakpoints } from './stepsLayout'
import { isStepSelectable, stepStatus } from './stepStatus'
import type { Step, StepSelectable } from './stepTypes'
import { TimelineSteps } from './TimelineSteps'

const LAYOUTS = { line: LineSteps, segments: SegmentSteps, timeline: TimelineSteps, compact: CompactSteps }

export type StepsVariant = keyof typeof LAYOUTS

export interface StepsProps {
  /** The steps, in order. */
  steps: readonly Step[]
  /** Index of the step being worked on. Use `steps.length` once finished, or leave out for a checklist done in any order. */
  current?: number
  /** `line` for most flows, `timeline` down the page, `segments` for a quiet bar, `compact` for one line. */
  variant?: StepsVariant
  /** Called with the index of a pressed step. Left out, steps only inform. */
  onStepSelect?: (index: number) => void
  /** `completed` lets people go back. `all` also lets them jump ahead, which suits editing something that already exists. */
  selectable?: StepSelectable
  /** Switches `line` and `segments` to `compact` when their container is narrow, on phones and in small dialogs alike. */
  compactWhenNarrow?: boolean
  /** Names the steps for screen readers, such as "New order progress". */
  label?: string
  /** Overrides for any user-facing string. */
  labels?: Partial<StepsLabels>
  /** Classes for the container. */
  className?: string
}

/** Where someone is in a multi-step flow, what is done, and what is left. */
export function Steps({
  steps,
  current,
  variant = 'line',
  onStepSelect,
  selectable = 'completed',
  compactWhenNarrow = true,
  label,
  labels: labelOverrides,
  className,
}: StepsProps) {
  const labels = { ...DEFAULT_STEPS_LABELS, ...labelOverrides }
  const items = steps.map((step, index) => {
    const status = stepStatus(step, index, current)
    return { step, index, status, isSelectable: onStepSelect != null && isStepSelectable(status, selectable) }
  })
  if (items.length === 0) return null

  const Layout = LAYOUTS[variant]
  const layoutProps = { items, label: label ?? labels.progress, labels, onStepSelect }
  const isAdaptive = compactWhenNarrow && (variant === 'line' || variant === 'segments')
  const breakpoints = stepBreakpoints(items.length)

  return (
    <div className={cn('@container w-full', className)}>
      {isAdaptive && (
        <div className={breakpoints.narrow}>
          <CompactSteps {...layoutProps} />
        </div>
      )}
      <div className={isAdaptive ? breakpoints.wide : undefined}>
        <Layout {...layoutProps} />
      </div>
    </div>
  )
}
