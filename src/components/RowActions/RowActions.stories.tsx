import type { Meta, StoryObj } from '@storybook/react-vite'
import { Archive, Copy, Package, Pencil, Trash2, Truck } from 'lucide-react'
import { useState } from 'react'
import { expect, fn, waitFor } from 'storybook/test'

import { portal, waitForMenuToClose } from '@/storyKit/portal'

import { RowActions } from './RowActions'
import type { RowAction } from './rowActionTypes'

const onEdit = fn()
const onDelete = fn()
const onPack = fn()

const ACTIONS: RowAction[] = [
  { id: 'edit', label: 'Edit', icon: Pencil, onSelect: onEdit },
  { id: 'duplicate', label: 'Duplicate', icon: Copy, onSelect: fn() },
  { id: 'archive', label: 'Archive', icon: Archive, onSelect: fn() },
  { id: 'delete', label: 'Delete', icon: Trash2, tone: 'danger', startsGroup: true, onSelect: onDelete },
]

const meta = {
  title: 'Components/RowActions',
  component: RowActions,
  parameters: {
    layout: 'centered',
    docs: {
      description: {
        component: [
          'The actions at the end of a table row. How they look is the reader’s choice, made once in account preferences: **icons and text** (the default), **icons only** with a tooltip on each, or **text only**. Describe each action once, with a label and an icon, and every mode follows.',
          'With text showing, two actions stay in the row and the rest move into a "more" menu, so a row with five actions stays narrow. Icons only shows them all. Put the most used action first and anything destructive last, behind `startsGroup`.',
          '**State.** None. The display comes from `DisplayPreferencesProvider`; without a provider it is `hybrid`, and `display` overrides both for one table.',
          '**Optimization.** Rows read one context value that only changes when the preference does. The menu’s content mounts when it opens, so long tables stay light.',
        ].join('\n\n'),
      },
    },
  },
  tags: ['autodocs'],
  args: { label: 'Actions for Nova Supply', actions: ACTIONS },
  argTypes: { display: { control: 'select', options: ['hybrid', 'icon', 'text'] } },
  beforeEach: () => {
    onEdit.mockClear()
    onDelete.mockClear()
  },
} satisfies Meta<typeof RowActions>

export default meta
type Story = StoryObj<typeof meta>

/** The default: icon and text, two actions in the row, the rest in the menu. */
export const IconsAndText: Story = {
  play: async ({ canvas, canvasElement, userEvent }) => {
    await expect(canvas.getAllByRole('button')).toHaveLength(3)
    await userEvent.click(canvas.getByRole('button', { name: 'Edit' }))
    await expect(onEdit).toHaveBeenCalledOnce()
    await userEvent.click(canvas.getByRole('button', { name: 'More actions' }))
    await userEvent.click(await portal(canvasElement).findByRole('menuitem', { name: 'Delete' }))
    await expect(onDelete).toHaveBeenCalledOnce()
    await waitForMenuToClose(canvasElement)
  },
}

/** Icons only: every action in the row, each named by a tooltip on hover and focus. */
export const IconsOnly: Story = {
  args: { display: 'icon' },
  play: async ({ canvas, canvasElement }) => {
    await expect(canvas.getAllByRole('button')).toHaveLength(4)
    canvas.getByRole('button', { name: 'Archive' }).focus()
    await waitFor(() => expect(portal(canvasElement).getByRole('tooltip')).toHaveTextContent('Archive'))
  },
}

/** Text only: no symbols to learn. */
export const TextOnly: Story = {
  args: { display: 'text' },
  play: async ({ canvas }) => {
    await expect(canvas.getByRole('button', { name: 'Edit' }).querySelector('svg')).toBeNull()
  },
}

/** Give a table with room to spare more inline actions. */
export const MoreInline: Story = { args: { maxInline: 4 } }

/** The next step stays in the row and everything else moves into the menu, so a table of orders reads as one obvious button per row. */
export const NextStepVisible: Story = {
  args: {
    maxInline: 1,
    label: 'Actions for order SO-1042',
    actions: [{ id: 'pack', label: 'Pack', icon: Package, onSelect: onPack }, ...ACTIONS],
  },
  beforeEach: () => {
    onPack.mockClear()
  },
  play: async ({ canvas, canvasElement, userEvent }) => {
    await expect(canvas.getAllByRole('button')).toHaveLength(2)
    await userEvent.click(canvas.getByRole('button', { name: 'Pack' }))
    await expect(onPack).toHaveBeenCalledOnce()
    await userEvent.click(canvas.getByRole('button', { name: 'More actions' }))
    await expect(await portal(canvasElement).findAllByRole('menuitem')).toHaveLength(4)
    await userEvent.keyboard('{Escape}')
    await waitForMenuToClose(canvasElement)
    await expect(canvas.getByRole('button', { name: 'More actions' })).toHaveFocus()
  },
}

/** An action that navigates is a real link, so it opens in a new tab like any other. */
export const WithLink: Story = {
  args: {
    actions: [{ id: 'orders', label: 'View orders', icon: Truck, link: <a href="#orders" /> }, ...ACTIONS.slice(0, 1)],
  },
  play: async ({ canvas }) => {
    await expect(canvas.getByRole('link', { name: 'View orders' })).toHaveAttribute('href', '#orders')
  },
}

/** Unavailable actions stay reachable and say why, in the row and in the menu. */
export const Unavailable: Story = {
  args: {
    actions: [
      { id: 'edit', label: 'Edit', icon: Pencil, onSelect: onEdit, disabledReason: 'Shipped orders cannot be edited' },
      { id: 'duplicate', label: 'Duplicate', icon: Copy },
      { id: 'delete', label: 'Delete', icon: Trash2, tone: 'danger', onSelect: onDelete, disabledReason: 'Has unpaid invoices' },
    ],
  },
  play: async ({ canvas, canvasElement, userEvent }) => {
    const edit = canvas.getByRole('button', { name: 'Edit' })
    edit.focus()
    await waitFor(() => expect(portal(canvasElement).getByRole('tooltip')).toHaveTextContent('Shipped orders cannot be edited'))
    await userEvent.keyboard('{Enter} ')
    await userEvent.click(edit)
    await expect(onEdit).not.toHaveBeenCalled()

    canvas.getByRole('button', { name: 'More actions' }).focus()
    await userEvent.keyboard('{Enter}')
    const remove = await portal(canvasElement).findByRole('menuitem', { name: /Has unpaid invoices/ })
    await expect(remove).toHaveAttribute('aria-disabled', 'true')
    await waitFor(() => expect(remove).toHaveFocus())
    await expect(getComputedStyle(remove).opacity).toBe('1')
    await userEvent.keyboard('{Enter} ')
    await userEvent.click(remove)
    await expect(onDelete).not.toHaveBeenCalled()
    await userEvent.keyboard('{Escape}')
    await waitForMenuToClose(canvasElement)
  },
}

function ArchiveOnce() {
  const [isArchived, setIsArchived] = useState(false)
  return (
    <RowActions
      label="Actions for Nova Supply"
      actions={[
        { id: 'archive', label: 'Archive', icon: Archive, onSelect: () => setIsArchived(true), disabledReason: isArchived ? 'Already archived' : undefined },
      ]}
    />
  )
}

/** An action that becomes unavailable after use keeps focus. */
export const UnavailableAfterUse: Story = {
  render: () => <ArchiveOnce />,
  play: async ({ canvas, userEvent }) => {
    canvas.getByRole('button', { name: 'Archive' }).focus()
    await userEvent.keyboard('{Enter}')
    const archive = canvas.getByRole('button', { name: 'Archive' })
    await expect(archive).toHaveAttribute('aria-disabled', 'true')
    await expect(archive).toHaveFocus()
  },
}

/** A spinner takes the icon’s place, and presses are ignored until it finishes. */
export const Pending: Story = {
  args: { actions: [{ id: 'edit', label: 'Edit', icon: Pencil, onSelect: onEdit, isPending: true }, ...ACTIONS.slice(1)] },
  play: async ({ canvas, userEvent }) => {
    const edit = canvas.getByRole('button', { name: 'Edit' })
    await expect(edit).toHaveAttribute('aria-busy', 'true')
    edit.focus()
    await userEvent.keyboard('{Enter}')
    await expect(onEdit).not.toHaveBeenCalled()
  },
}

/** Someone with no permissions sees nothing, not an empty group. */
export const NoActions: Story = {
  args: { actions: [] },
  play: async ({ canvas }) => {
    await expect(canvas.queryByRole('group')).toBeNull()
  },
}

/** The dark theme. */
export const Dark: Story = { args: { display: 'icon' }, globals: { theme: 'dark' } }

/** Mirrored for right-to-left layouts. */
export const RightToLeft: Story = { globals: { direction: 'rtl' } }
