import { createContext, useContext } from 'react'

import { type ActionDisplay, DEFAULT_DISPLAY_PREFERENCES, type DisplayPreferences } from './displayPreferences'

export type SetDisplayPreference = <Key extends keyof DisplayPreferences>(key: Key, value: DisplayPreferences[Key]) => void

export const DisplayPreferencesContext = createContext<{
  preferences: DisplayPreferences
  setPreference: SetDisplayPreference
} | null>(null)

/** The current preferences and their setter, for a settings screen. Throws outside `DisplayPreferencesProvider`. */
export function useDisplayPreferences() {
  const context = useContext(DisplayPreferencesContext)
  if (context == null) throw new Error('useDisplayPreferences must be used inside DisplayPreferencesProvider')
  return context
}

/** The action display to render: the local override, then the person's preference, then `hybrid`. */
export function useActionDisplay(override?: ActionDisplay): ActionDisplay {
  const context = useContext(DisplayPreferencesContext)
  return override ?? (context?.preferences ?? DEFAULT_DISPLAY_PREFERENCES).actionDisplay
}
