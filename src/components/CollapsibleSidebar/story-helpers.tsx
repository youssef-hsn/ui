import type { ReactNode } from 'react'
import type { Decorator } from '@storybook/react-vite'
import {
  Activity,
  Blocks,
  BookOpen,
  Boxes,
  Building2,
  Calendar,
  ChartLine,
  Columns3,
  CreditCard,
  EyeOff,
  FilePen,
  FileText,
  Files,
  Filter,
  FolderKanban,
  GanttChartSquare,
  Gauge,
  Home,
  KeyRound,
  LayoutDashboard,
  LayoutGrid,
  LifeBuoy,
  ListTodo,
  Receipt,
  Rocket,
  ScrollText,
  Send,
  Settings,
  ShieldCheck,
  UserPlus,
  Users,
  Users2,
  Webhook,
} from 'lucide-react'

import { Button } from '@/components/ui/button'
import {
  Sidebar,
  SidebarContent,
  SidebarInset,
  SidebarProvider,
  SidebarTrigger,
  useSidebar,
} from '@/components/ui/sidebar'

import type { NavItem, SidebarUser } from './types'

/**
 * Primary nav for a **normal project workspace** — the neutral default other
 * agents should reproduce: a mix of flat links and nested collapsible groups,
 * with "Dashboard" marked as the current page. (For a product-specific example,
 * see {@link saasMainItems}.)
 */
export const mainItems: NavItem[] = [
  { title: 'Dashboard', url: '#/dashboard', icon: LayoutDashboard, isActive: true },
  { title: 'Tasks', url: '#/tasks', icon: ListTodo },
  {
    title: 'Projects',
    url: '#/projects',
    icon: FolderKanban,
    items: [
      { title: 'All Projects', url: '#/projects', icon: LayoutGrid },
      { title: 'Board', url: '#/projects/board', icon: Columns3 },
      { title: 'Timeline', url: '#/projects/timeline', icon: GanttChartSquare },
    ],
  },
  {
    title: 'Documents',
    url: '#/documents',
    icon: FileText,
    items: [
      { title: 'All Documents', url: '#/documents', icon: Files },
      { title: 'Shared with me', url: '#/documents/shared', icon: Users },
      { title: 'Drafts', url: '#/documents/drafts', icon: FilePen },
    ],
  },
  { title: 'Calendar', url: '#/calendar', icon: Calendar },
]

/** A flat-only variant of the primary nav (no nested groups). */
export const flatItems: NavItem[] = [
  { title: 'Dashboard', url: '#/dashboard', icon: LayoutDashboard, isActive: true },
  { title: 'Tasks', url: '#/tasks', icon: ListTodo },
  { title: 'Documents', url: '#/documents', icon: FileText },
  { title: 'Calendar', url: '#/calendar', icon: Calendar },
]

/** Recently visited entries for the Recents section. */
export const recents: NavItem[] = [
  { title: 'Q3 Product Roadmap', url: '#/documents/q3-roadmap', icon: FileText },
  { title: 'Website Redesign', url: '#/projects/website-redesign', icon: FolderKanban },
  { title: 'Design Review Notes', url: '#/documents/design-review', icon: FileText },
  { title: 'Sprint 24 Planning', url: '#/documents/sprint-24', icon: FileText },
]

/** Compact support/feedback/settings links for the footer. */
export const secondaryItems: NavItem[] = [
  { title: 'Support', url: '#/support', icon: LifeBuoy },
  { title: 'Feedback', url: '#/feedback', icon: Send },
  { title: 'Settings', url: '#/settings', icon: Settings },
]

/** Extra dropdown items for the user menu. */
export const userExtraItems: NavItem[] = [
  { title: 'Settings', url: '#/settings', icon: Settings },
]

/** A sample signed-in user. */
export const sampleUser: SidebarUser = {
  name: 'Ada Lovelace',
  email: 'ada@example.com',
}

// ---------------------------------------------------------------------------
// SaaS setup — sample data for the `SaaSWorkspace` story. Shows how the same
// sidebar dresses up for a multi-tenant SaaS product: a workspace + plan in the
// header, and the sections a SaaS app leans on — analytics, billing & usage,
// team & roles, and developer/API tooling.
// ---------------------------------------------------------------------------

/**
 * SaaS workspace mark — a rounded accent tile with a workspace glyph. Passed as
 * the sidebar's `logo` so the header reads like a tenant/workspace brand.
 */
export function SaaSLogo() {
  return (
    <div className="bg-sidebar-primary text-sidebar-primary-foreground flex aspect-square size-8 items-center justify-center rounded-lg">
      <Boxes className="size-4" />
    </div>
  )
}

/** Primary nav for a SaaS product: overview plus analytics, billing, team, and developer sections. */
export const saasMainItems: NavItem[] = [
  { title: 'Overview', url: '#/overview', icon: Home, isActive: true },
  {
    title: 'Analytics',
    url: '#/analytics',
    icon: ChartLine,
    items: [
      { title: 'Usage', url: '#/analytics/usage', icon: Activity },
      { title: 'Reports', url: '#/analytics/reports', icon: FileText },
      { title: 'Funnels', url: '#/analytics/funnels', icon: Filter },
    ],
  },
  { title: 'Customers', url: '#/customers', icon: Users },
  {
    title: 'Billing & Usage',
    url: '#/billing',
    icon: CreditCard,
    items: [
      { title: 'Plan', url: '#/billing/plan', icon: Rocket },
      { title: 'Invoices', url: '#/billing/invoices', icon: Receipt },
      { title: 'Usage Limits', url: '#/billing/usage', icon: Gauge },
    ],
  },
  {
    title: 'Team',
    url: '#/team',
    icon: Users2,
    items: [
      { title: 'Members', url: '#/team/members', icon: Users },
      { title: 'Roles & Permissions', url: '#/team/roles', icon: ShieldCheck },
      { title: 'Invitations', url: '#/team/invitations', icon: UserPlus },
    ],
  },
  {
    title: 'Developers',
    url: '#/developers',
    icon: Blocks,
    items: [
      { title: 'API Keys', url: '#/developers/api-keys', icon: KeyRound },
      { title: 'Webhooks', url: '#/developers/webhooks', icon: Webhook },
      { title: 'Logs', url: '#/developers/logs', icon: ScrollText },
    ],
  },
]

/** Recents tuned to a SaaS workflow — a customer, an invoice, a key, a report. */
export const saasRecents: NavItem[] = [
  { title: 'Acme Corp — Enterprise', url: '#/customers/acme-corp', icon: Building2 },
  { title: 'October Invoice', url: '#/billing/invoices/october', icon: Receipt },
  { title: 'Production API Key', url: '#/developers/api-keys/prod', icon: KeyRound },
  { title: 'Weekly Usage Report', url: '#/analytics/reports/weekly', icon: FileText },
]

/** Footer links for the SaaS setup — docs, support, workspace settings. */
export const saasSecondaryItems: NavItem[] = [
  { title: 'Documentation', url: '#/docs', icon: BookOpen },
  { title: 'Support', url: '#/support', icon: LifeBuoy },
  { title: 'Workspace Settings', url: '#/settings', icon: Settings },
]

/** User-menu extras for the SaaS setup — invite teammates, manage the workspace. */
export const saasUserExtraItems: NavItem[] = [
  { title: 'Invite members', url: '#/team/invitations', icon: UserPlus },
  { title: 'Workspace settings', url: '#/settings', icon: Settings },
]

/** A sample signed-in user for the SaaS workspace. */
export const saasUser: SidebarUser = {
  name: 'Ada Lovelace',
  email: 'ada@acme.cloud',
}

/**
 * A page top bar with the sidebar trigger (collapse/expand) and a "Hide"
 * button that drives the third `hidden` state — the differentiator of this
 * sidebar over the stock shadcn one.
 */
export function TopBar({ title = 'Overview' }: { title?: string }) {
  const { hideSidebar } = useSidebar()
  return (
    <header className="flex h-14 items-center gap-2 border-b px-4">
      <SidebarTrigger />
      <span className="text-sm font-medium">{title}</span>
      <Button
        variant="ghost"
        size="sm"
        className="ml-auto gap-1.5"
        onClick={hideSidebar}
      >
        <EyeOff className="size-4" />
        Hide
      </Button>
    </header>
  )
}

/** Placeholder page body so the inset area reads like a real app. */
export function PagePlaceholder() {
  return (
    <div className="flex flex-1 flex-col gap-4 p-6">
      <div className="bg-muted/50 h-8 w-48 rounded-lg" />
      <div className="grid gap-4 md:grid-cols-3">
        <div className="bg-muted/50 aspect-video rounded-xl" />
        <div className="bg-muted/50 aspect-video rounded-xl" />
        <div className="bg-muted/50 aspect-video rounded-xl" />
      </div>
      <div className="bg-muted/50 min-h-64 flex-1 rounded-xl" />
    </div>
  )
}

/**
 * Decorator for the sub-nav component stories: mounts the story inside a real
 * `SidebarProvider` + `Sidebar` shell (so `useSidebar` and sidebar styling
 * work) next to an inset page with a top bar.
 */
export const withSidebar: Decorator = (Story) => (
  <SidebarProvider>
    <Sidebar collapsible="icon">
      <SidebarContent>
        <Story />
      </SidebarContent>
    </Sidebar>
    <SidebarInset>
      <TopBar />
      <PagePlaceholder />
    </SidebarInset>
  </SidebarProvider>
)

/**
 * Wraps children in the provider + inset shell used by the composed
 * `CollapsibleSidebar` stories. `providerProps` flows to `SidebarProvider`
 * (e.g. `defaultOpen`, `forceMobile`).
 */
export function Shell({
  children,
  providerProps,
}: {
  children: ReactNode
  providerProps?: Parameters<typeof SidebarProvider>[0]
}) {
  return (
    <SidebarProvider {...providerProps}>
      {children}
      <SidebarInset>
        <TopBar />
        <PagePlaceholder />
      </SidebarInset>
    </SidebarProvider>
  )
}
