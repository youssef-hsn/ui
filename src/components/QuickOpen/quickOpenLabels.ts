/** Every user-facing string the dialog adds on its own. Interpolated labels are functions. */
export type QuickOpenLabels = {
  results: string
  loading: string
  noResults: string
  noResultsFor: (term: string) => string
  opening: (name: string) => string
  retry: string
  close: string
}

export const DEFAULT_QUICK_OPEN_LABELS: QuickOpenLabels = {
  results: 'Results',
  loading: 'Loading…',
  noResults: 'No results',
  noResultsFor: (term) => `No results for “${term}”`,
  opening: (name) => `Opening ${name}…`,
  retry: 'Try again',
  close: 'Close',
}
