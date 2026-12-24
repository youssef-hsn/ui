import type { ActionDisplay } from '@/components/DisplayPreferences/displayPreferences'

/** Icon-only rows show every action; rows with text keep `maxInline` and move the rest into the menu. */
export function splitActions<T>(actions: readonly T[], display: ActionDisplay, maxInline: number): { inline: T[]; overflow: T[] } {
  if (display === 'icon') return { inline: [...actions], overflow: [] }
  return { inline: actions.slice(0, maxInline), overflow: actions.slice(maxInline) }
}
