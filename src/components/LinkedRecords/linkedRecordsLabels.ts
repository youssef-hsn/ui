/** Every user-facing string the section adds on its own. Interpolated labels are functions. */
export type LinkedRecordsLabels = {
  added: (name: string) => string
  alreadyLinked: (name: string) => string
  undo: string
  alreadyAdded: string
  remove: (name: string) => string
  empty: string
  loading: string
  retry: string
  removeTitle: (name: string) => string
  keep: string
  removeLink: string
  removing: string
  blockedTitle: (name: string) => string
  blockers: string
  close: string
}

export const DEFAULT_LINKED_RECORDS_LABELS: LinkedRecordsLabels = {
  added: (name) => `${name} added.`,
  alreadyLinked: (name) => `${name} was already linked.`,
  undo: 'Undo',
  alreadyAdded: 'Added',
  remove: (name) => `Remove ${name}`,
  empty: 'Nothing linked yet.',
  loading: 'Loading…',
  retry: 'Try again',
  removeTitle: (name) => `Remove ${name}?`,
  keep: 'Keep',
  removeLink: 'Remove link',
  removing: 'Removing…',
  blockedTitle: (name) => `${name} can’t be removed yet`,
  blockers: 'Records that block removal',
  close: 'Close',
}
