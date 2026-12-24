import type { Step, StepSelectable, StepStatus } from './stepTypes'

/** Where a step stands. The current step is always `current`; `isComplete` overrides position for the rest. */
export function stepStatus(step: Step, index: number, current: number | undefined): StepStatus {
  if (index === current) return 'current'
  const isComplete = step.isComplete ?? (current != null && index < current)
  return isComplete ? 'complete' : 'upcoming'
}

/** Whether pressing a step does anything. The current step never does. */
export function isStepSelectable(status: StepStatus, selectable: StepSelectable): boolean {
  return status === 'complete' || (status === 'upcoming' && selectable === 'all')
}
