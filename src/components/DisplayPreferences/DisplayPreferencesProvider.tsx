import { type ReactNode, useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react'

import type { DisplayPreferences } from './displayPreferences'
import { DisplayPreferencesContext, type SetDisplayPreference } from './displayPreferencesContext'
import { readDisplayPreferences, writeDisplayPreferences } from './displayPreferencesStorage'

export interface DisplayPreferencesProviderProps {
  /** The account's saved preferences. When given, the caller owns them and browser storage is not used. */
  value?: DisplayPreferences
  /** Called with the full preferences after a change, for example to save them to the account. */
  onChange?: (preferences: DisplayPreferences) => void
  /** The browser storage key used when `value` is not given. Include the person's id on shared computers. */
  storageKey?: string
  /** The app, or any part of it that should share one set of preferences. */
  children: ReactNode
}

/** Shares one person's display preferences with everything inside. Saves to the browser unless the caller owns the value. */
export function DisplayPreferencesProvider({
  value,
  onChange,
  storageKey = 'display-preferences',
  children,
}: DisplayPreferencesProviderProps) {
  const [saved, setSaved] = useState(() => readDisplayPreferences(storageKey))
  const [savedKey, setSavedKey] = useState(storageKey)
  if (savedKey !== storageKey) {
    setSavedKey(storageKey)
    setSaved(readDisplayPreferences(storageKey))
  }

  const onChangeRef = useRef(onChange)
  useLayoutEffect(() => {
    onChangeRef.current = onChange
  })

  const isControlled = value != null
  const preferences = value ?? saved

  useEffect(() => {
    if (isControlled) return
    const syncFromOtherTab = (event: StorageEvent) => {
      if (event.key === storageKey || event.key == null) setSaved(readDisplayPreferences(storageKey))
    }
    window.addEventListener('storage', syncFromOtherTab)
    return () => window.removeEventListener('storage', syncFromOtherTab)
  }, [isControlled, storageKey])

  const setPreference = useCallback<SetDisplayPreference>(
    (key, next) => {
      const updated = { ...preferences, [key]: next }
      if (!isControlled) {
        setSaved(updated)
        writeDisplayPreferences(storageKey, updated)
      }
      onChangeRef.current?.(updated)
    },
    [preferences, isControlled, storageKey],
  )

  const context = useMemo(() => ({ preferences, setPreference }), [preferences, setPreference])
  return <DisplayPreferencesContext value={context}>{children}</DisplayPreferencesContext>
}
