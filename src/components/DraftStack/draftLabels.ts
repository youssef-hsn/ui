/** Every user-facing string of the draft host, bars, and tray. Interpolated labels are functions. */
export type DraftLabels = {
  untitled: string
  minimize: string
  close: string
  bar: string
  item: (position: number, title: string) => string
  closeItem: (title: string) => string
  more: (count: number) => string
  tray: (count: number) => string
}

export const DEFAULT_DRAFT_LABELS: DraftLabels = {
  untitled: 'Untitled draft',
  minimize: 'Minimize to drafts',
  close: 'Close without saving',
  bar: 'Open drafts',
  item: (position, title) => `Draft ${position}: ${title}`,
  closeItem: (title) => `Close “${title}” without saving`,
  more: (count) => (count === 1 ? '1 more draft' : `${count} more drafts`),
  tray: (count) => (count === 1 ? '1 draft in progress' : `${count} drafts in progress`),
}
