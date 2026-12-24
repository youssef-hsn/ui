import type { ActionDisplay } from './displayPreferences'

/** Every user-facing string of the action display picker. */
export type ActionDisplayLabels = {
  title: string
  options: Record<ActionDisplay, { name: string; description: string }>
  sampleEdit: string
  sampleArchive: string
}

export const DEFAULT_ACTION_DISPLAY_LABELS: ActionDisplayLabels = {
  title: 'Action buttons',
  options: {
    hybrid: { name: 'Icons and text', description: 'Easiest to scan' },
    icon: { name: 'Icons only', description: 'Most compact, names on hover' },
    text: { name: 'Text only', description: 'No symbols to learn' },
  },
  sampleEdit: 'Edit',
  sampleArchive: 'Archive',
}
