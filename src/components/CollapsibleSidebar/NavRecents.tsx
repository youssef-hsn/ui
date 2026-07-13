import { useState } from 'react'
import { Check, ChevronDown, ChevronUp, LucideLink, X } from 'lucide-react'

import {
  SidebarGroup,
  SidebarGroupLabel,
  SidebarMenu,
  SidebarMenuAction,
  SidebarMenuButton,
  SidebarMenuItem,
} from '@/components/ui/sidebar'

import { NavLink } from './nav-link'
import type { LinkComponent, NavItem } from './types'

export interface NavRecentsProps {
  /** Recently visited entries. When empty, the section renders nothing. */
  recents: NavItem[]
  /** Heading shown above the list. */
  label?: string
  /** Max rows shown once expanded. */
  maxVisible?: number
  /** Rows shown before the "More" toggle. */
  collapsedCount?: number
  /** When provided, a "Clear" action appears in the expanded footer. */
  onClear?: () => void
  /** Element used to render links — defaults to `<a href>`. */
  linkComponent?: LinkComponent
}

/**
 * A "Recents" section with an expand/collapse toggle and a per-row
 * copy-link action (writes `origin + url` to the clipboard, showing a check for
 * two seconds). Renders `null` when there are no recents, and is hidden while
 * the sidebar is collapsed to icons.
 */
export function NavRecents({
  recents,
  label = 'Recents',
  maxVisible = 5,
  collapsedCount = 3,
  onClear,
  linkComponent,
}: NavRecentsProps) {
  const [isExpanded, setIsExpanded] = useState(false)
  const [copiedUrl, setCopiedUrl] = useState<string | null>(null)

  if (recents.length === 0) {
    return null
  }

  const handleCopyLink = async (url: string) => {
    try {
      const fullUrl = `${window.location.origin}${url}`
      await navigator.clipboard.writeText(fullUrl)
      setCopiedUrl(url)
      setTimeout(() => setCopiedUrl(null), 2000)
    } catch (err) {
      console.error('Failed to copy link:', err)
    }
  }

  const itemsToShow = isExpanded ? maxVisible : collapsedCount
  const visibleRecents = recents.slice(0, itemsToShow)
  const hasMoreItems = recents.length > collapsedCount

  return (
    <SidebarGroup className="group-data-[collapsible=icon]:hidden">
      <SidebarGroupLabel>{label}</SidebarGroupLabel>
      <SidebarMenu>
        {visibleRecents.map((item) => (
          <SidebarMenuItem key={item.title}>
            <SidebarMenuButton asChild>
              <NavLink linkComponent={linkComponent} url={item.url}>
                {item.icon && <item.icon />}
                <span>{item.title}</span>
              </NavLink>
            </SidebarMenuButton>
            <SidebarMenuAction
              showOnHover
              onClick={() => handleCopyLink(item.url)}
            >
              {copiedUrl === item.url ? (
                <Check className="h-4 w-4" />
              ) : (
                <LucideLink className="h-4 w-4" />
              )}
              <span className="sr-only">Copy link</span>
            </SidebarMenuAction>
          </SidebarMenuItem>
        ))}
        {hasMoreItems && !isExpanded && (
          <SidebarMenuItem>
            <SidebarMenuButton
              className="text-sidebar-foreground/70"
              onClick={() => setIsExpanded(true)}
            >
              <ChevronDown className="text-sidebar-foreground/70" />
              <span>More ({recents.length - collapsedCount} more)</span>
            </SidebarMenuButton>
          </SidebarMenuItem>
        )}
        {isExpanded && (
          <SidebarMenuItem>
            <div className="flex gap-2 px-2">
              <SidebarMenuButton
                className="text-sidebar-foreground/70 min-w-fit"
                onClick={() => setIsExpanded(false)}
              >
                <ChevronUp className="text-sidebar-foreground/70" />
                <span>Show Less</span>
              </SidebarMenuButton>
              {onClear && (
                <SidebarMenuButton
                  className="text-sidebar-foreground/70"
                  onClick={onClear}
                >
                  <X className="text-sidebar-foreground/70" />
                  <span>Clear</span>
                </SidebarMenuButton>
              )}
            </div>
          </SidebarMenuItem>
        )}
      </SidebarMenu>
    </SidebarGroup>
  )
}
