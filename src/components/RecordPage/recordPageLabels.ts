/** Every user-facing string the page adds on its own. Interpolated labels are functions. */
export type RecordPageLabels = {
  actions: (title: string) => string
}

export const DEFAULT_RECORD_PAGE_LABELS: RecordPageLabels = {
  actions: (title) => `Actions for ${title}`,
}

/** Every user-facing string the facts list adds on its own. */
export type RecordFactsLabels = {
  notSet: string
}

export const DEFAULT_RECORD_FACTS_LABELS: RecordFactsLabels = {
  notSet: 'Not set',
}
