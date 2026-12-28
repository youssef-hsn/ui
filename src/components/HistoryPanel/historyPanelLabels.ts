/** Every user-facing string the panel adds on its own. Interpolated labels are functions. */
export type HistoryPanelLabels = {
  title: string
  noChanges: string
  loading: string
  emptyValue: string
  by: string
  system: string
  reason: string
  changedTo: string
  fieldValue: (field: string) => string
  listAddedFirst: (field: string) => string
  listAdded: string
  listRemovedFirst: (field: string) => string
  listRemoved: string
  showEarlier: string
  retry: string
}

export const DEFAULT_HISTORY_PANEL_LABELS: HistoryPanelLabels = {
  title: 'History',
  noChanges: 'No changes yet.',
  loading: 'Loading history…',
  emptyValue: 'Empty',
  by: 'By',
  system: 'System',
  reason: 'Reason:',
  changedTo: 'changed to',
  fieldValue: (field) => `${field}:`,
  listAddedFirst: (field) => `${field}, added:`,
  listAdded: 'Added:',
  listRemovedFirst: (field) => `${field}, removed:`,
  listRemoved: 'Removed:',
  showEarlier: 'Show earlier changes',
  retry: 'Try again',
}
