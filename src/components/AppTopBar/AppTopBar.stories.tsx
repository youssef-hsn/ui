import { LayoutGrid, SquareKanban, Table2 } from 'lucide-react'
import { useState } from 'react'
import type { Meta, StoryObj } from '@storybook/react-vite'
import { expect, fn, waitFor, within } from 'storybook/test'

import { DraftHost } from '@/components/DraftStack/DraftHost'
import { DraftTray } from '@/components/DraftStack/DraftTray'
import { ViewSwitcher } from '@/components/ViewSwitcher/ViewSwitcher'
import { DraftWorkspace } from '@/storyKit/draftWorkspace'
import { withOrderEntry } from '@/storyKit/orderEntry'
import { portal } from '@/storyKit/portal'
import { withQueryClient } from '@/storyKit/withQueryClient'

import { AppTopBar } from './AppTopBar'

const SUBTITLE = 'All open orders across every warehouse, newest first'

const VIEWS = [
  { value: 'cards', label: 'Cards', icon: LayoutGrid },
  { value: 'table', label: 'Table', icon: Table2 },
  { value: 'board', label: 'Board', icon: SquareKanban },
] as const

function OrdersViewSwitcher() {
  const [view, setView] = useState<(typeof VIEWS)[number]['value']>('table')
  return <ViewSwitcher label="View" value={view} options={VIEWS} onChange={setView} />
}

const meta = {
  title: 'Components/AppTopBar',
  component: AppTopBar,
  decorators: [withOrderEntry, withQueryClient],
  parameters: {
    layout: 'fullscreen',
    docs: {
      description: {
        component: [
          'The page header for data-heavy screens: a title, an optional description that the user can reveal by dragging the bottom edge or pressing the info button, and slots at both ends for view switchers and the draft tray. The bottom edge is a keyboard-operable splitter that snaps between a 56 px and an 88 px header.',
          '**State.** A transient drag height while dragging, plus an expanded flag that is controlled (`isExpanded` + `onExpandedChange`) or local (`defaultExpanded`).',
          '**Optimization.** Pointer capture keeps the drag on the handle with no document listeners; snap math is pure; the drag delta is divided by the root font scale so it tracks the pointer when text is enlarged.',
        ].join('\n\n'),
      },
    },
  },
  tags: ['autodocs'],
  args: { title: 'Orders', subtitle: SUBTITLE, onExpandedChange: fn() },
} satisfies Meta<typeof AppTopBar>

export default meta
type Story = StoryObj<typeof meta>

/** The bottom edge is a splitter: arrow keys snap the description open and closed. */
export const Default: Story = {
  play: async ({ canvas, userEvent }) => {
    const handle = canvas.getByRole('separator', { name: 'Resize header' })
    handle.focus()
    await userEvent.keyboard('{ArrowDown}')
    await expect(handle).toHaveAttribute('aria-valuenow', '88')
    await expect(canvas.getByText(SUBTITLE)).not.toHaveAttribute('inert')
    await userEvent.keyboard('{ArrowUp}')
    await expect(handle).toHaveAttribute('aria-valuenow', '56')
  },
}

/** The info button reveals the description too. */
export const ExpandWithInfoButton: Story = {
  play: async ({ canvas, userEvent }) => {
    const toggle = canvas.getByRole('button', { name: 'Show description' })
    await userEvent.click(toggle)
    await expect(toggle).toHaveAttribute('aria-expanded', 'true')
    await waitFor(() => expect(canvas.getByText(SUBTITLE)).toBeVisible())
  },
}

/** Without a description there is nothing to reveal: no splitter and no info button. */
export const NoSubtitle: Story = {
  args: { subtitle: undefined },
  play: async ({ canvas }) => {
    await expect(canvas.queryByRole('separator')).toBeNull()
    await expect(canvas.queryByRole('button', { name: 'Show description' })).toBeNull()
  },
}

/** Hosting a view switcher and the draft tray, the header becomes the way back into minimized drafts. */
export const WithDraftTrayAndViewSwitcher: Story = {
  render: (args) => (
    <DraftWorkspace
      header={
        <AppTopBar
          {...args}
          end={
            <>
              <OrdersViewSwitcher />
              <DraftTray variant="menu" />
            </>
          }
        />
      }
    >
      <DraftHost />
    </DraftWorkspace>
  ),
  play: async ({ canvas, canvasElement, userEvent }) => {
    const body = portal(canvasElement)
    await userEvent.click(canvas.getByRole('button', { name: 'New order' }))
    await userEvent.click(await body.findByRole('button', { name: 'Minimize to drafts' }))
    const banner = await canvas.findByRole('banner')
    await expect(await within(banner).findByRole('button', { name: '1 draft in progress' })).toBeInTheDocument()
  },
}

/** Mirrored for right-to-left layouts. */
export const RightToLeft: Story = {
  args: { defaultExpanded: true },
  globals: { direction: 'rtl' },
}
