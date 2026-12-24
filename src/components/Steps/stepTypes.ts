import type { ReactNode } from 'react'

/** One step of a flow or a checklist. */
export type Step = {
  /** Stable key. */
  id: string
  /** Short name, one or two words. */
  label: string
  /** A quiet line under the label. Shown by `timeline`. */
  description?: string
  /** Anything to show with the step, such as its fields. Shown by `timeline`. */
  content?: ReactNode
  /** Marks a step that may be skipped. */
  isOptional?: boolean
  /** Marks a step that needs fixing. Wins over its status. */
  hasError?: boolean
  /** Whether the step is done. Left out, every step before `current` is. */
  isComplete?: boolean
}

export type StepStatus = 'complete' | 'current' | 'upcoming'

/** Which steps can be pressed: only finished ones, or any. */
export type StepSelectable = 'completed' | 'all'

/** A step with everything a layout needs to draw it. */
export type StepItem = { step: Step; index: number; status: StepStatus; isSelectable: boolean }
