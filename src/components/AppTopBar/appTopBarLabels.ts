/** Every user-facing string of the top bar. */
export type AppTopBarLabels = { resize: string; expand: string; collapse: string; expandHint: string }

export const DEFAULT_APP_TOP_BAR_LABELS: AppTopBarLabels = {
  resize: 'Resize header',
  expand: 'Show description',
  collapse: 'Hide description',
  expandHint: 'Click to keep the description open',
}
