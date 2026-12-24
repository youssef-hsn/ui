/** Every user-facing string of steps. Interpolated labels are functions. */
export type StepsLabels = {
  /** The accessible name when no `label` is given. */
  progress: string
  completed: string
  needsAttention: string
  needsAttentionIn: (label: string) => string
  optional: string
  position: (position: number, total: number) => string
  next: (label: string) => string
  lastStep: string
  allDone: string
}

export const DEFAULT_STEPS_LABELS: StepsLabels = {
  progress: 'Progress',
  completed: 'Completed',
  needsAttention: 'Needs attention',
  needsAttentionIn: (label) => `Needs attention: ${label}`,
  optional: 'Optional',
  position: (position, total) => `Step ${position.toLocaleString()} of ${total.toLocaleString()}`,
  next: (label) => `Next: ${label}`,
  lastStep: 'Last step',
  allDone: 'All steps complete',
}
