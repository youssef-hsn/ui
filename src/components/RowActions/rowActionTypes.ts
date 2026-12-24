import type { LucideIcon } from 'lucide-react'
import type { ReactElement } from 'react'

/** One thing a person can do to a row. Always give both a label and an icon; the display preference decides what shows. */
export type RowAction = {
  /** Stable key within the row. */
  id: string
  /** Short verb, such as "Edit". Also the tooltip and accessible name in icon mode. */
  label: string
  /** The action's symbol. */
  icon: LucideIcon
  /** Runs the action. */
  onSelect?: () => void
  /** An empty link element to navigate with instead, such as `<a href="…" />` or a router `<Link to="…" />`. */
  link?: ReactElement
  /** `danger` turns red on hover and focus, and is red inside the menu. */
  tone?: 'default' | 'danger'
  /** Makes the action unavailable and says why. It stays focusable so the reason can be read. */
  disabledReason?: string
  /** Shows a spinner and ignores presses. */
  isPending?: boolean
  /** Draws a divider before this action. */
  startsGroup?: boolean
}
