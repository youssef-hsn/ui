import type { DraftLabels } from '../draftLabels'
import type { Draft } from '../draftStack'

/** The available styles of the bar that shows open drafts. */
export type DraftBarVariant = 'numbered' | 'tabs' | 'breadcrumb' | 'layers'

/** What every bar style receives. `drafts[0]` is the newest. */
export type DraftBarProps = {
  drafts: Draft[]
  activeID: string | null
  onActivate: (id: string) => void
  onClose: (id: string) => void
  labels: DraftLabels
}
