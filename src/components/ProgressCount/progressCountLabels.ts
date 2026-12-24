/** Every user-facing string of a count. Interpolated labels are functions. */
export type ProgressCountLabels = {
  /** Formats each number. */
  number: (value: number) => string
  /** The visible text of the `sentence` variant. */
  sentence: (value: string, total: string) => string
  /** What screen readers hear in place of "3 / 5". */
  spoken: (value: string, total: string) => string
  /** The accessible name when no `label` is given. */
  progress: string
}

export const DEFAULT_PROGRESS_COUNT_LABELS: ProgressCountLabels = {
  number: (value) => value.toLocaleString(),
  sentence: (value, total) => `${value} of ${total}`,
  spoken: (value, total) => `${value} of ${total}`,
  progress: 'Progress',
}
