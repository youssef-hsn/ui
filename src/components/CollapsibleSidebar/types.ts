import type { ElementType } from 'react'
import type { LucideIcon } from 'lucide-react'

/**
 * A single navigation entry. Nest `items` to build a collapsible group; a top
 * level item with no `items` renders as a flat link.
 */
export type NavItem = {
  /** Visible label. */
  title: string
  /** Destination. Rendered as `href` on the default `<a>`, or passed to a
   * custom `linkComponent` (e.g. a router `Link`'s `to`). */
  url: string
  /** Optional leading icon (a lucide icon component). */
  icon?: LucideIcon
  /** Marks a group as expanded by default / a link as the current page. */
  isActive?: boolean
  /** Child items — presence turns this entry into a collapsible group. */
  items?: NavItem[]
}

/** The signed-in user shown in {@link NavUser}. */
export type SidebarUser = {
  /** Full name; also seeds the avatar fallback initials. */
  name: string
  /** Email shown under the name. */
  email: string
  /** Optional avatar image URL. */
  avatar?: string
}

/**
 * Element used to render nav links. Defaults to `'a'` (with `url` → `href`).
 * Pass a router `Link` component to integrate client-side navigation; it will
 * receive `to={url}` plus the link content as children.
 */
export type LinkComponent = ElementType
