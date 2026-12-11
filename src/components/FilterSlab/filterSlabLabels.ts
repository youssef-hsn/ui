/** Every user-facing string of the filter slab. Interpolated labels are functions. */
export type FilterSlabLabels = {
  filters: string
  clearAll: string
  active: (count: number) => string
  none: string
  all: string
  clearField: (label: string) => string
}

export const DEFAULT_FILTER_SLAB_LABELS: FilterSlabLabels = {
  filters: 'Filters',
  clearAll: 'Clear all filters',
  active: (count) => `${count} filters active`,
  none: 'No filters active',
  all: 'All',
  clearField: (label) => `Clear ${label}`,
}
