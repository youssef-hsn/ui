export { CollapsibleSidebar } from './CollapsibleSidebar'
export type { CollapsibleSidebarProps } from './CollapsibleSidebar'
export { NavMain } from './NavMain'
export type { NavMainProps } from './NavMain'
export { NavRecents } from './NavRecents'
export type { NavRecentsProps } from './NavRecents'
export { NavUser } from './NavUser'
export type { NavUserProps } from './NavUser'
export { NavSecondary } from './NavSecondary'
export type { NavSecondaryProps } from './NavSecondary'
export type { LinkComponent, NavItem, SidebarUser } from './types'

// Re-export the provider/shell primitives consumers need to mount the sidebar.
export {
  SidebarProvider,
  SidebarInset,
  SidebarTrigger,
  useSidebar,
} from '@/components/ui/sidebar'
