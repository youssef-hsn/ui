import type { ComponentPropsWithoutRef } from 'react'

import {
  SidebarGroup,
  SidebarGroupContent,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
} from '@/components/ui/sidebar'

import { NavLink } from './nav-link'
import type { LinkComponent, NavItem } from './types'

export interface NavSecondaryProps
  extends ComponentPropsWithoutRef<typeof SidebarGroup> {
  /** Small support / feedback / settings links. */
  items: NavItem[]
  /** Element used to render links — defaults to `<a href>`. */
  linkComponent?: LinkComponent
}

/**
 * A compact secondary link group, typically pinned near the footer for
 * support / feedback / settings. Renders with the small button size.
 */
export function NavSecondary({
  items,
  linkComponent,
  ...props
}: NavSecondaryProps) {
  return (
    <SidebarGroup {...props}>
      <SidebarGroupContent>
        <SidebarMenu>
          {items.map((item) => (
            <SidebarMenuItem key={item.title}>
              <SidebarMenuButton asChild size="sm" isActive={item.isActive}>
                <NavLink linkComponent={linkComponent} url={item.url}>
                  {item.icon && <item.icon />}
                  <span>{item.title}</span>
                </NavLink>
              </SidebarMenuButton>
            </SidebarMenuItem>
          ))}
        </SidebarMenu>
      </SidebarGroupContent>
    </SidebarGroup>
  )
}
