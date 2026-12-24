import { type DisplayPreferences, parseDisplayPreferences } from './displayPreferences'

/** Reads the browser's saved preferences, or the defaults when storage is empty or blocked. */
export function readDisplayPreferences(storageKey: string): DisplayPreferences {
  try {
    return parseDisplayPreferences(window.localStorage.getItem(storageKey))
  } catch {
    return parseDisplayPreferences(null)
  }
}

/** Saves preferences. When storage is blocked or full, the choice lasts until the page reloads. */
export function writeDisplayPreferences(storageKey: string, preferences: DisplayPreferences): void {
  try {
    window.localStorage.setItem(storageKey, JSON.stringify(preferences))
  } catch {
    return
  }
}
