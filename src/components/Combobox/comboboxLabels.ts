/** Every user-facing string the comboboxes render. Interpolated labels are functions. */
export type ComboboxLabels = {
  placeholder: string
  search: string
  loading: string
  noResults: string
  noResultsFor: (term: string) => string
  loadMore: (remaining: number) => string
  loadingMore: string
  retry: string
  createNamed: (term: string) => string
  selectedCount: (count: number) => string
  remove: (item: string) => string
  selectFirst: (parent: string) => string
  unresolved: string
}

export const DEFAULT_COMBOBOX_LABELS: ComboboxLabels = {
  placeholder: 'Select…',
  search: 'Search…',
  loading: 'Loading…',
  noResults: 'No results',
  noResultsFor: (term) => `No results for “${term}”`,
  loadMore: (remaining) => `Load more (${remaining} left)`,
  loadingMore: 'Loading more…',
  retry: 'Try again',
  createNamed: (term) => `Create “${term}”`,
  selectedCount: (count) => `${count} selected`,
  remove: (item) => `Remove ${item}`,
  selectFirst: (parent) => `Select ${parent} first`,
  unresolved: 'Selection unavailable',
}
