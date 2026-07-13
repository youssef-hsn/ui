import type { ComponentProps, ReactNode } from 'react'

import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarHeader,
  SidebarMenuButton,
  SidebarRail,
} from '@/components/ui/sidebar'

import { NavMain } from './NavMain'
import { NavRecents } from './NavRecents'
import { NavSecondary } from './NavSecondary'
import { NavUser } from './NavUser'
import type { LinkComponent, NavItem, SidebarUser } from './types'

/** Default brand mark — a soft, blue-accent rounded tile with an initial. */
function DefaultLogo() {
  return (
    <div className="bg-sidebar-primary text-sidebar-primary-foreground flex aspect-square size-8 items-center justify-center rounded-lg text-sm font-semibold">
      C
    </div>
  )
}

export interface CollapsibleSidebarProps
  extends Omit<ComponentProps<typeof Sidebar>, 'children'> {
  /** Primary navigation (flat links + collapsible groups). */
  mainItems: NavItem[]
  /** Optional "Recents" entries with per-row copy-link. Omit to hide. */
  recents?: NavItem[]
  /** Called when the "Recents" section's Clear action is used. */
  onClearRecents?: () => void
  /** Optional secondary footer links (support / feedback / settings). */
  secondaryItems?: NavItem[]
  /** The signed-in user for the footer row. Omit / set `userLoading` for a
   * loading skeleton. */
  user?: SidebarUser
  /** Show the user row as a loading skeleton. */
  userLoading?: boolean
  /** Extra dropdown items appended above "Log out". */
  userExtraItems?: NavItem[]
  /** Called when the user chooses "Log out". */
  onLogout?: () => void
  /** Fired on nav activation — useful for breadcrumbs / analytics. */
  onNavigate?: (item: NavItem, parent?: NavItem) => void
  /** Element used to render all nav links — defaults to `<a href>`. Pass a
   * router `Link` (receives `to={url}`) to integrate client-side routing. */
  linkComponent?: LinkComponent
  /** Brand mark shown in the header. Defaults to a blue-accent placeholder tile. */
  logo?: ReactNode
  /** Primary brand label in the header. */
  title?: string
  /** Secondary brand label (plan / org) under the title. */
  subtitle?: string
}

/**
 * An application navigation shell: a friendly sidebar that collapses to an
 * icon rail, slides off-canvas, or hides entirely, with a mobile `Sheet` drawer,
 * a `Cmd/Ctrl+B` shortcut, tooltips when collapsed, nested nav groups, a Recents
 * section, and a user menu. All app state is passed via props, so it drops into
 * any project. Must be rendered inside `SidebarProvider`.
 *
 * The boundary (`SidebarRail`) is a draggable, keyboard-operable splitter: drag
 * it to resize the panel; drag past the minimum to snap to the icon rail, and
 * further to hide it; a plain click still toggles. Set the resize range via
 * `SidebarProvider`'s `defaultWidth` / `minWidth` / `maxWidth`; the chosen width
 * persists across reloads.
 */
export function CollapsibleSidebar({
  mainItems,
  recents,
  onClearRecents,
  secondaryItems,
  user,
  userLoading,
  userExtraItems,
  onLogout,
  onNavigate,
  linkComponent,
  logo,
  title = 'Acme Inc',
  subtitle = 'Enterprise',
  collapsible = 'icon',
  ...props
}: CollapsibleSidebarProps) {
  return (
    <Sidebar collapsible={collapsible} {...props}>
      <SidebarHeader>
        <SidebarMenuButton
          size="lg"
          className="data-[state=open]:bg-sidebar-accent data-[state=open]:text-sidebar-accent-foreground"
        >
          {logo ?? <DefaultLogo />}
          <div className="grid flex-1 text-left text-sm leading-tight">
            <span className="truncate font-medium">{title}</span>
            <span className="truncate text-xs">{subtitle}</span>
          </div>
        </SidebarMenuButton>
      </SidebarHeader>
      <SidebarContent>
        <NavMain
          items={mainItems}
          linkComponent={linkComponent}
          onNavigate={onNavigate}
        />
        {recents && recents.length > 0 && (
          <NavRecents
            recents={recents}
            linkComponent={linkComponent}
            onClear={onClearRecents}
            maxVisible={5}
            collapsedCount={1}
          />
        )}
      </SidebarContent>
      <SidebarFooter>
        {secondaryItems && secondaryItems.length > 0 && (
          <NavSecondary items={secondaryItems} linkComponent={linkComponent} />
        )}
        <NavUser
          user={user}
          isLoading={userLoading}
          onLogout={onLogout}
          extraItems={userExtraItems}
        />
      </SidebarFooter>
      <SidebarRail />
    </Sidebar>
  )
}
