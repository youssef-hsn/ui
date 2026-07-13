import { ChevronRight } from 'lucide-react'

import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from '@/components/ui/collapsible'
import {
  SidebarGroup,
  SidebarGroupLabel,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarMenuSub,
  SidebarMenuSubButton,
  SidebarMenuSubItem,
} from '@/components/ui/sidebar'

import { NavLink } from './nav-link'
import type { LinkComponent, NavItem } from './types'

export interface NavMainProps {
  /** Primary navigation entries. Items with nested `items` render as
   * collapsible groups; the rest render as flat links. */
  items: NavItem[]
  /** Heading shown above the menu (hidden when collapsed to icons). */
  label?: string
  /** Element used to render links — defaults to `<a href>`. Pass a router
   * `Link` to integrate client-side navigation (receives `to={url}`). */
  linkComponent?: LinkComponent
  /** Called when a nav item is activated. For a nested child, `parent` is the
   * group it belongs to. Handy for driving breadcrumbs or analytics. */
  onNavigate?: (item: NavItem, parent?: NavItem) => void
}

/**
 * The primary navigation section: a mix of flat links and collapsible groups
 * with nested sub-links. Groups expand in place; when the sidebar is collapsed
 * to icons, the group buttons show tooltips.
 */
export function NavMain({
  items,
  label = 'Navigation',
  linkComponent,
  onNavigate,
}: NavMainProps) {
  return (
    <SidebarGroup>
      <SidebarGroupLabel>{label}</SidebarGroupLabel>
      <SidebarMenu>
        {items.map((item) =>
          !item.items || item.items.length === 0 ? (
            <SidebarMenuItem key={item.title}>
              <SidebarMenuButton
                asChild
                isActive={item.isActive}
                tooltip={item.title}
              >
                <NavLink
                  linkComponent={linkComponent}
                  url={item.url}
                  onClick={() => onNavigate?.(item)}
                >
                  {item.icon && <item.icon />}
                  <span>{item.title}</span>
                </NavLink>
              </SidebarMenuButton>
            </SidebarMenuItem>
          ) : (
            <Collapsible
              key={item.title}
              asChild
              defaultOpen={item.isActive}
              className="group/collapsible"
            >
              <SidebarMenuItem>
                <CollapsibleTrigger asChild>
                  <SidebarMenuButton tooltip={item.title}>
                    {item.icon && <item.icon />}
                    <span>{item.title}</span>
                    <ChevronRight className="ml-auto transition-transform duration-200 group-data-[state=open]/collapsible:rotate-90" />
                  </SidebarMenuButton>
                </CollapsibleTrigger>
                <CollapsibleContent>
                  <SidebarMenuSub>
                    {item.items?.map((subItem) => (
                      <SidebarMenuSubItem key={subItem.title}>
                        <SidebarMenuSubButton
                          asChild
                          isActive={subItem.isActive}
                        >
                          <NavLink
                            linkComponent={linkComponent}
                            url={subItem.url}
                            onClick={() => onNavigate?.(subItem, item)}
                          >
                            {subItem.icon && <subItem.icon />}
                            <span>{subItem.title}</span>
                          </NavLink>
                        </SidebarMenuSubButton>
                      </SidebarMenuSubItem>
                    ))}
                  </SidebarMenuSub>
                </CollapsibleContent>
              </SidebarMenuItem>
            </Collapsible>
          )
        )}
      </SidebarMenu>
    </SidebarGroup>
  )
}
