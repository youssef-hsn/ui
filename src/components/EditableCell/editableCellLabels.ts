/** Every user-facing string the cell adds on its own. Interpolated labels are functions. */
export type EditableCellLabels = {
  notSet: string
  saved: (label: string) => string
  notSaved: (label: string) => string
  retry: string
  /** `current` is the text of the value that stays, or nothing when the cell is empty. */
  keep: (current?: string) => string
}

export const DEFAULT_EDITABLE_CELL_LABELS: EditableCellLabels = {
  notSet: 'Not set',
  saved: (label) => `${label} saved.`,
  notSaved: (label) => `${label} not saved`,
  retry: 'Try again',
  keep: (current) => (current == null ? 'Leave it empty' : `Keep ${current}`),
}
