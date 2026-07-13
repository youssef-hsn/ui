import type { ComponentProps } from 'react'
import type { Meta, StoryObj } from '@storybook/react-vite'
import { expect, fn, userEvent, within } from 'storybook/test'
import { FileText, Inbox, LayoutDashboard, Star } from 'lucide-react'

import {
  Sidebar,
  SidebarContent,
  SidebarGroup,
  SidebarGroupLabel,
  SidebarMenu,
  SidebarMenuAction,
  SidebarMenuBadge,
  SidebarMenuButton,
  SidebarMenuItem,
} from '@/components/ui/sidebar'

import { CollapsibleSidebar } from './CollapsibleSidebar'
import {
  mainItems,
  recents,
  saasMainItems,
  saasRecents,
  saasSecondaryItems,
  saasUser,
  saasUserExtraItems,
  SaaSLogo,
  sampleUser,
  secondaryItems,
  Shell,
  userExtraItems,
} from './story-helpers'

type StoryProps = ComponentProps<typeof CollapsibleSidebar> & {
  /** Provider prop — sidebar starts expanded when `true`. */
  defaultOpen?: boolean
  /** Provider prop — force the mobile `Sheet` drawer regardless of viewport. */
  forceMobile?: boolean
  /** Provider prop — expanded width in px when there's no persisted cookie. */
  defaultWidth?: number
  /** Provider prop — smallest width the rail resizes to before snapping to icon. */
  minWidth?: number
  /** Provider prop — largest width the rail resizes to. */
  maxWidth?: number
}

const meta = {
  title: 'Components/CollapsibleSidebar',
  component: CollapsibleSidebar,
  parameters: {
    layout: 'fullscreen',
    docs: {
      description: {
        component:
          'A friendly application navigation shell. Collapses to an icon rail, slides off-canvas, or hides entirely; provides a mobile `Sheet` drawer, a `Cmd/Ctrl+B` shortcut, tooltips when collapsed, nested nav groups, a Recents section with per-row copy-link, and a user menu. The boundary is a draggable, keyboard-operable splitter: drag to resize between `minWidth` and `maxWidth`, drag past the minimum to snap to the icon rail and further to hide it; a plain click still toggles, and the chosen width persists across reloads. All app state is passed via props. Render inside `SidebarProvider` (the stories use a shared shell that supplies it).',
      },
    },
  },
  tags: ['autodocs'],
  argTypes: {
    variant: {
      control: 'inline-radio',
      options: ['sidebar', 'floating', 'inset'],
      description: 'Container treatment for the sidebar.',
    },
    side: {
      control: 'inline-radio',
      options: ['left', 'right'],
      description: 'Which edge the sidebar docks to.',
    },
    collapsible: {
      control: 'inline-radio',
      options: ['offcanvas', 'icon', 'none'],
      description: 'How the sidebar collapses when toggled.',
    },
    defaultOpen: { control: 'boolean' },
    defaultWidth: { control: { type: 'range', min: 160, max: 480, step: 8 } },
    minWidth: { control: { type: 'range', min: 120, max: 320, step: 8 } },
    maxWidth: { control: { type: 'range', min: 280, max: 560, step: 8 } },
    title: { control: 'text' },
    subtitle: { control: 'text' },
    mainItems: { control: false },
    recents: { control: false },
    secondaryItems: { control: false },
    user: { control: false },
    userExtraItems: { control: false },
  },
  args: {
    mainItems,
    recents,
    secondaryItems,
    user: sampleUser,
    userExtraItems,
    onLogout: fn(),
    onNavigate: fn(),
    onClearRecents: fn(),
    title: 'Acme Inc',
    subtitle: 'Project workspace',
    variant: 'sidebar',
    side: 'left',
    collapsible: 'icon',
    defaultOpen: true,
    forceMobile: false,
  },
  render: ({ defaultOpen, forceMobile, defaultWidth, minWidth, maxWidth, ...args }) => (
    <Shell
      providerProps={{ defaultOpen, forceMobile, defaultWidth, minWidth, maxWidth }}
    >
      <CollapsibleSidebar {...args} />
    </Shell>
  ),
} satisfies Meta<StoryProps>

export default meta
type Story = StoryObj<typeof meta>

/**
 * A **normal project workspace** — the neutral baseline. Expanded and
 * icon-collapsible, with the full navigation (Dashboard is the current page),
 * recents, and the user footer. This is the default shape to reproduce; the
 * `SaaSWorkspace` story below shows the same shell dressed for a SaaS product.
 */
export const Default: Story = {}

/**
 * The same sidebar configured for a **SaaS product**. The header carries the
 * workspace name and current plan (`Acme Cloud · Growth plan`); the navigation
 * swaps in the sections a SaaS app needs — Analytics, Billing & Usage, Team
 * (with roles & invitations), and Developers (API keys, webhooks, logs) — while
 * Recents surfaces a customer, an invoice, and an API key. Everything is driven
 * by the same props, so adopting this setup is purely a matter of the data you
 * pass in.
 */
export const SaaSWorkspace: Story = {
  args: {
    logo: <SaaSLogo />,
    title: 'Acme Cloud',
    subtitle: 'Growth plan',
    mainItems: saasMainItems,
    recents: saasRecents,
    secondaryItems: saasSecondaryItems,
    user: saasUser,
    userExtraItems: saasUserExtraItems,
  },
}

/**
 * The boundary is a draggable splitter. Drag its edge to resize the panel
 * between `minWidth` (192px) and `maxWidth` (384px); the width pins at the
 * minimum until you drag back out. Keep dragging inward and it snaps to the
 * collapsed icon rail (below ~120px), then hides entirely (below ~24px). A
 * plain click with no drag still toggles collapse/expand, and the width you
 * choose is persisted in a cookie across reloads.
 */
export const ResizableBoundary: Story = {}

/**
 * Custom resize range via `SidebarProvider` props — a wider `defaultWidth` of
 * 320px, a narrower `minWidth` of 160px, and a roomier `maxWidth` of 480px.
 */
export const CustomResizeBounds: Story = {
  args: { defaultWidth: 320, minWidth: 160, maxWidth: 480 },
}

/**
 * The boundary is keyboard-operable. Tab to it (a focus ring appears), then use
 * the Arrow keys to resize by 16px, `Home`/`End` to jump to min/max, and
 * `Enter` to toggle. The play function focuses the separator and presses
 * ArrowRight three times, asserting the reported width grows. (Pointer-capture
 * drags are flaky to synthesize, so drag interactions stay manual QA.)
 */
export const ResizeWithKeyboard: Story = {
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement)
    const rail = canvas.getByRole('separator', { name: /resize sidebar/i })
    rail.focus()
    // Jump to the minimum first so the assertion is independent of any width
    // persisted from a previous session (the cookie could otherwise pin us at max).
    await userEvent.keyboard('{Home}')
    const before = Number(rail.getAttribute('aria-valuenow'))
    await userEvent.keyboard('{ArrowRight}{ArrowRight}{ArrowRight}')
    const after = Number(rail.getAttribute('aria-valuenow'))
    await expect(after).toBeGreaterThan(before)
  },
}

/**
 * Starts collapsed to the icon rail — hover a button to see its tooltip. Drag
 * the boundary outward (past ~120px) to re-expand it at the minimum width.
 */
export const CollapsedToIcon: Story = {
  args: { defaultOpen: false },
}

/**
 * The third state, unique to this sidebar: fully hidden. The story hides it on
 * load; the top-bar trigger (or `Cmd/Ctrl+B`) brings it back. Dragging the
 * boundary all the way in (past the icon rail) reaches this same state.
 */
export const Hidden: Story = {
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement)
    await userEvent.click(canvas.getByRole('button', { name: /hide/i }))
  },
}

/** `collapsible="offcanvas"` — collapsing slides the whole panel off-screen. */
export const OffcanvasCollapsible: Story = {
  args: { collapsible: 'offcanvas' },
}

/** Detached, rounded, shadowed `floating` container. */
export const Floating: Story = {
  args: { variant: 'floating' },
}

/** `inset` variant — the page content sits in a rounded, inset card. */
export const Inset: Story = {
  args: { variant: 'inset' },
}

/** Docked to the right edge. */
export const RightSide: Story = {
  args: { side: 'right' },
}

/**
 * The mobile `Sheet` drawer. `forceMobile` opens the overlay drawer regardless
 * of the preview width (the real hook switches at `< 768px`).
 */
export const MobileDrawer: Story = {
  args: { forceMobile: true },
}

/** The footer user row while the user is still loading. */
export const LoadingUser: Story = {
  args: { user: undefined, userLoading: true },
}

/**
 * Primitive feature — count badges on menu rows (`SidebarMenuBadge`). Built by
 * composing the underlying `Sidebar*` primitives directly.
 */
export const WithBadges: Story = {
  render: () => (
    <Shell providerProps={{ defaultOpen: true }}>
      <Sidebar collapsible="icon">
        <SidebarContent>
          <SidebarGroup>
            <SidebarGroupLabel>Workspace</SidebarGroupLabel>
            <SidebarMenu>
              <SidebarMenuItem>
                <SidebarMenuButton tooltip="Inbox">
                  <Inbox />
                  <span>Inbox</span>
                </SidebarMenuButton>
                <SidebarMenuBadge>12</SidebarMenuBadge>
              </SidebarMenuItem>
              <SidebarMenuItem>
                <SidebarMenuButton tooltip="Drafts">
                  <FileText />
                  <span>Drafts</span>
                </SidebarMenuButton>
                <SidebarMenuBadge>3</SidebarMenuBadge>
              </SidebarMenuItem>
              <SidebarMenuItem>
                <SidebarMenuButton isActive tooltip="Starred">
                  <Star />
                  <span>Starred</span>
                </SidebarMenuButton>
                <SidebarMenuBadge>99+</SidebarMenuBadge>
              </SidebarMenuItem>
            </SidebarMenu>
          </SidebarGroup>
        </SidebarContent>
      </Sidebar>
    </Shell>
  ),
}

/**
 * Primitive feature — a per-row action button revealed on hover
 * (`SidebarMenuAction showOnHover`).
 */
export const WithMenuActions: Story = {
  render: () => (
    <Shell providerProps={{ defaultOpen: true }}>
      <Sidebar collapsible="icon">
        <SidebarContent>
          <SidebarGroup>
            <SidebarGroupLabel>Projects</SidebarGroupLabel>
            <SidebarMenu>
              {['Orbit', 'Nimbus', 'Halcyon'].map((name) => (
                <SidebarMenuItem key={name}>
                  <SidebarMenuButton tooltip={name}>
                    <LayoutDashboard />
                    <span>{name}</span>
                  </SidebarMenuButton>
                  <SidebarMenuAction showOnHover onClick={fn()}>
                    <Star className="size-4" />
                    <span className="sr-only">Star {name}</span>
                  </SidebarMenuAction>
                </SidebarMenuItem>
              ))}
            </SidebarMenu>
          </SidebarGroup>
        </SidebarContent>
      </Sidebar>
    </Shell>
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement)
    // The action buttons are present (visually revealed on hover).
    await expect(canvas.getByRole('button', { name: /star orbit/i })).toBeInTheDocument()
  },
}
