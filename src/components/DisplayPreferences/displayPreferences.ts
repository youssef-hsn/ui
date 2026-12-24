export const ACTION_DISPLAYS = ['hybrid', 'icon', 'text'] as const

/** How action buttons look: icon and text, icon with a tooltip, or text alone. */
export type ActionDisplay = (typeof ACTION_DISPLAYS)[number]

/** Everything a person can choose about how the interface presents itself. */
export type DisplayPreferences = { actionDisplay: ActionDisplay }

export const DEFAULT_DISPLAY_PREFERENCES: DisplayPreferences = { actionDisplay: 'hybrid' }

const isActionDisplay = (value: unknown): value is ActionDisplay => ACTION_DISPLAYS.some((display) => display === value)

const parseJSON = (raw: string): unknown => {
  try {
    return JSON.parse(raw)
  } catch {
    return null
  }
}

/** Reads saved preferences. Anything missing, broken, or unknown becomes its default. */
export function parseDisplayPreferences(raw: string | null): DisplayPreferences {
  const saved = raw == null ? null : parseJSON(raw)
  if (saved == null || typeof saved !== 'object') return DEFAULT_DISPLAY_PREFERENCES
  const actionDisplay = 'actionDisplay' in saved ? saved.actionDisplay : null
  return { actionDisplay: isActionDisplay(actionDisplay) ? actionDisplay : DEFAULT_DISPLAY_PREFERENCES.actionDisplay }
}
