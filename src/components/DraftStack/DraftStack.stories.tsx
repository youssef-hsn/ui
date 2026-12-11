import type { Meta, StoryObj } from '@storybook/react-vite'
import { expect, fn, waitFor, within } from 'storybook/test'

import { NameForm, OrderForm } from '@/storyKit/demoForms'
import { withDraftWorkspace } from '@/storyKit/draftWorkspace'
import { withOrderEntry } from '@/storyKit/orderEntry'
import { portal, waitForPopoverToClose } from '@/storyKit/portal'
import { SeedDrafts } from '@/storyKit/seedDrafts'
import { withLargeText } from '@/storyKit/withLargeText'
import { withQueryClient } from '@/storyKit/withQueryClient'

import { DraftHost, type DraftHostProps } from './DraftHost'

type StoryArgs = DraftHostProps & {
  /** Most drafts open at once; read when the provider mounts. */
  limit?: number
  /** Called with a draft's title when its form submits. */
  onSubmitDraft?: (title: string) => void
}

type PlayContext = {
  canvas: ReturnType<typeof within>
  canvasElement: HTMLElement
  userEvent: { click: (element: Element) => Promise<void> }
}

const openStacked = async ({ canvas, canvasElement, userEvent }: PlayContext) => {
  const body = portal(canvasElement)
  await userEvent.click(canvas.getByRole('button', { name: 'New order' }))
  await userEvent.click(await body.findByRole('button', { name: 'Add New customer' }))
  return body.findByRole('navigation', { name: 'Open drafts' })
}

const expectNoDialog = async (canvasElement: HTMLElement) => {
  await waitFor(() => expect(portal(canvasElement).queryByRole('dialog')).toBeNull())
}

const meta = {
  title: 'Components/DraftStack',
  component: DraftHost,
  decorators: [withDraftWorkspace, withOrderEntry, withQueryClient],
  parameters: {
    layout: 'fullscreen',
    docs: {
      description: {
        component: [
          'Stacked, minimizable "draft" dialogs for data-entry apps where one form depends on another: halfway through a new order, the customer doesn’t exist, so "New customer" opens on top while the order waits. Every paused draft keeps its typed state; a bar shows where you are and what’s waiting; cancelling a child resumes the draft that opened it.',
          '**State.** `DraftStackProvider` owns a store scoped to itself (never a module singleton) and renders every live draft tree, so drafts survive the host unmounting and several workspaces can coexist. `DraftHost` is presentational chrome: one dialog, the bar, and the header. `limit` is read once, when the provider mounts.',
          '**Optimization.** Draft bodies render into stable DOM containers that the host moves into its dialog, so switching drafts re-renders only the two entry roots whose `isActive` changed and never remounts a form.',
        ].join('\n\n'),
      },
    },
  },
  tags: ['autodocs'],
  render: (args) => <DraftHost bar={args.bar} dismiss={args.dismiss} labels={args.labels} />,
  args: { onSubmitDraft: fn() },
  argTypes: {
    bar: { control: 'select', options: ['numbered'] },
    dismiss: { control: 'inline-radio', options: ['close', 'minimize'] },
  },
} satisfies Meta<StoryArgs>

export default meta
type Story = StoryObj<typeof meta>

/** A child draft opened from a parent shows the bar with the newest draft active. */
export const Stacked: Story = {
  play: async (context) => {
    const bar = await openStacked(context)
    await expect(within(bar).getAllByRole('button')).toHaveLength(2)
    await expect(within(bar).getByRole('button', { name: 'Draft 1: New customer' })).toHaveAttribute(
      'aria-current',
      'true',
    )
  },
}

/** One draft is a plain dialog with minimize and close in its header. */
export const SingleDraft: Story = {
  play: async ({ canvas, canvasElement, userEvent }) => {
    const body = portal(canvasElement)
    await userEvent.click(canvas.getByRole('button', { name: 'New order' }))
    await expect(await body.findByRole('dialog', { name: 'New order' })).toBeInTheDocument()
    await expect(body.queryByRole('navigation', { name: 'Open drafts' })).toBeNull()
    await expect(body.getByRole('button', { name: 'Minimize to drafts' })).toBeInTheDocument()
    await expect(body.getByRole('button', { name: 'Close without saving' })).toBeInTheDocument()
  },
}

/** Typed values survive switching drafts and minimizing the stack. */
export const KeepsPausedState: Story = {
  play: async ({ canvas, canvasElement, userEvent }) => {
    const body = portal(canvasElement)
    await userEvent.click(canvas.getByRole('button', { name: 'New order' }))
    await userEvent.type(await body.findByLabelText('New order name'), 'Order 42')
    await userEvent.click(body.getByRole('button', { name: 'Add New customer' }))
    await userEvent.type(await body.findByLabelText('New customer name'), 'Harbor')
    await userEvent.click(body.getByRole('button', { name: 'Draft 2: New order' }))
    await waitFor(() => expect(body.getByLabelText('New order name')).toHaveValue('Order 42'))
    await userEvent.click(body.getByRole('button', { name: 'Minimize to drafts' }))
    await expectNoDialog(canvasElement)
    await userEvent.click(canvas.getByRole('button', { name: 'Resume drafts' }))
    await userEvent.click(await body.findByRole('button', { name: 'Draft 1: New customer' }))
    await waitFor(() => expect(body.getByLabelText('New customer name')).toHaveValue('Harbor'))
  },
}

/** Cancelling a child resumes its opener and focuses the opener's first field. */
export const ResumesOpenerOnCancel: Story = {
  play: async (context) => {
    const body = portal(context.canvasElement)
    await openStacked(context)
    await context.userEvent.click(body.getByRole('button', { name: 'Cancel' }))
    await expect(await body.findByRole('dialog', { name: 'New order' })).toBeInTheDocument()
    await waitFor(() => expect(context.canvasElement.ownerDocument.activeElement).toBe(body.getByLabelText('New order name')))
  },
}

/** Even after switching to another draft in between, cancelling a child resumes its own opener. */
export const CrossSwitchResumesOpener: Story = {
  play: async ({ canvas, canvasElement, userEvent }) => {
    const body = portal(canvasElement)
    await userEvent.click(canvas.getByRole('button', { name: 'New order' }))
    await userEvent.click(await body.findByRole('button', { name: 'Minimize to drafts' }))
    await expectNoDialog(canvasElement)
    await userEvent.click(canvas.getByRole('button', { name: 'New task' }))
    await userEvent.click(await body.findByRole('button', { name: 'Draft 2: New order' }))
    await userEvent.click(await body.findByRole('button', { name: 'Add New customer' }))
    await userEvent.click(await body.findByRole('button', { name: 'Cancel' }))
    await expect(await body.findByRole('dialog', { name: 'New order' })).toBeInTheDocument()
  },
}

/** Minimizing from the header hides the dialog and keeps the draft. */
export const MinimizeFromHeader: Story = {
  play: async ({ canvas, canvasElement, userEvent }) => {
    const body = portal(canvasElement)
    await userEvent.click(canvas.getByRole('button', { name: 'New order' }))
    await userEvent.click(await body.findByRole('button', { name: 'Minimize to drafts' }))
    await expectNoDialog(canvasElement)
    await expect(canvas.getByText('Drafts: 1')).toBeInTheDocument()
  },
}

/** A draft whose form renders nothing, such as one behind a permission gate, closes itself. */
export const EmptyDraftCloses: Story = {
  play: async ({ canvas, canvasElement, userEvent }) => {
    await userEvent.click(canvas.getByRole('button', { name: 'Open gated draft' }))
    await expectNoDialog(canvasElement)
    await waitFor(() => expect(canvas.getByText('Drafts: 0')).toBeInTheDocument())
  },
}

/** Submitting a child never submits its opener. */
export const ChildSubmitIsolated: Story = {
  play: async (context) => {
    const body = portal(context.canvasElement)
    await openStacked(context)
    await context.userEvent.click(body.getByRole('button', { name: 'Save' }))
    await expect(context.args.onSubmitDraft).toHaveBeenCalledOnce()
    await expect(context.args.onSubmitDraft).toHaveBeenCalledWith('New customer')
    await expect(context.args.onSubmitDraft).not.toHaveBeenCalledWith('New order')
  },
}

/** A combobox inside a single draft picks without closing the dialog. */
export const DropdownInSingleDraft: Story = {
  play: async ({ canvas, canvasElement, userEvent }) => {
    const body = portal(canvasElement)
    await userEvent.click(canvas.getByRole('button', { name: 'Order with pickers' }))
    await userEvent.click(await body.findByRole('combobox', { name: 'Warehouse' }))
    await userEvent.click(await body.findByRole('option', { name: /East dock/ }))
    await waitForPopoverToClose(canvasElement)
    await expect(body.getByRole('dialog', { name: 'New order' })).toBeInTheDocument()
  },
}

/** A combobox inside a stacked draft picks without minimizing the stack, and refocuses its search on reopen. */
export const DropdownInStackedDraft: Story = {
  render: (args) => (
    <>
      <SeedDrafts
        drafts={[
          { title: 'New task', render: (close) => <NameForm title="New task" onClose={close} /> },
          { title: 'New order', render: (close) => <OrderForm open onClose={close} /> },
        ]}
      />
      <DraftHost bar={args.bar} dismiss={args.dismiss} />
    </>
  ),
  play: async ({ canvasElement, userEvent }) => {
    const body = portal(canvasElement)
    await userEvent.click(await body.findByRole('combobox', { name: 'Warehouse' }))
    await userEvent.click(await body.findByRole('option', { name: /East dock/ }))
    await waitForPopoverToClose(canvasElement)
    await expect(body.getByRole('dialog', { name: 'New order' })).toBeInTheDocument()
    const bar = body.getByRole('navigation', { name: 'Open drafts' })
    await expect(within(bar).getAllByRole('button')).toHaveLength(2)
    await userEvent.click(body.getByRole('combobox', { name: 'Warehouse' }))
    await waitFor(() => expect(body.getByPlaceholderText('Search…')).toHaveFocus())
    await expect(canvasElement.ownerDocument.querySelector('[data-slot="dialog-content"]')).toHaveTextContent('New order')
    await userEvent.keyboard('{Escape}')
    await waitForPopoverToClose(canvasElement)
  },
}

/** Pressing outside a stack minimizes it instead of discarding work. */
export const PressOutsideMinimizesStack: Story = {
  play: async (context) => {
    await openStacked(context)
    const overlay = context.canvasElement.ownerDocument.querySelector('[data-slot="dialog-overlay"]') as HTMLElement
    await context.userEvent.pointer({ keys: '[MouseLeft]', target: overlay })
    await expectNoDialog(context.canvasElement)
    await expect(context.canvas.getByText('Drafts: 2')).toBeInTheDocument()
  },
}

/** Pressing outside a single draft minimizes it too; an outside press never discards work. */
export const PressOutsideMinimizesSingleDraft: Story = {
  play: async ({ canvas, canvasElement, userEvent }) => {
    const body = portal(canvasElement)
    await userEvent.click(canvas.getByRole('button', { name: 'New order' }))
    await body.findByRole('dialog', { name: 'New order' })
    const overlay = canvasElement.ownerDocument.querySelector('[data-slot="dialog-overlay"]') as HTMLElement
    await userEvent.pointer({ keys: '[MouseLeft]', target: overlay })
    await expectNoDialog(canvasElement)
    await expect(canvas.getByText('Drafts: 1')).toBeInTheDocument()
  },
}

/** Escape discards only the active child and resumes its opener. */
export const EscapeClosesActiveChild: Story = {
  play: async (context) => {
    const body = portal(context.canvasElement)
    await openStacked(context)
    await context.userEvent.keyboard('{Escape}')
    await expect(await body.findByRole('dialog', { name: 'New order' })).toBeInTheDocument()
    await waitFor(() => expect(context.canvas.getByText('Drafts: 1')).toBeInTheDocument())
  },
}

/** With `dismiss: 'minimize'`, Escape minimizes instead of discarding. */
export const MinimizeOnDismiss: Story = {
  args: { dismiss: 'minimize' },
  play: async ({ canvas, canvasElement, userEvent }) => {
    const body = portal(canvasElement)
    await userEvent.click(canvas.getByRole('button', { name: 'New order' }))
    await body.findByRole('dialog', { name: 'New order' })
    await userEvent.keyboard('{Escape}')
    await expectNoDialog(canvasElement)
    await expect(canvas.getByText('Drafts: 1')).toBeInTheDocument()
  },
}

/** Past the limit, the oldest unrelated draft is discarded and announced. */
export const EvictionNotice: Story = {
  args: { limit: 2 },
  play: async ({ canvas, canvasElement, userEvent }) => {
    const body = portal(canvasElement)
    const minimize = async () => {
      await userEvent.click(await body.findByRole('button', { name: 'Minimize to drafts' }))
      await expectNoDialog(canvasElement)
    }
    await userEvent.click(canvas.getByRole('button', { name: 'New order' }))
    await minimize()
    await userEvent.click(canvas.getByRole('button', { name: 'New task' }))
    await minimize()
    await userEvent.click(canvas.getByRole('button', { name: 'New order' }))
    await waitFor(() =>
      expect(canvas.getByRole('status', { hidden: true })).toHaveTextContent('“New order” was discarded'),
    )
  },
}

/** The bar sits above the card, inside the viewport, and is never clipped. */
export const BarStaysVisible: Story = {
  play: async (context) => {
    const bar = await openStacked(context)
    await waitFor(() => expect(bar.getBoundingClientRect().top).toBeGreaterThanOrEqual(0))
    const dialog = portal(context.canvasElement).getByRole('dialog')
    await expect(getComputedStyle(dialog).overflow).toBe('visible')
  },
}

/** At 150% root text, the stacked dialog keeps its actions and its bar on screen. */
export const LargeTextStacked: Story = {
  decorators: [withLargeText],
  play: async (context) => {
    const bar = await openStacked(context)
    const submit = portal(context.canvasElement).getByRole('button', { name: 'Save' })
    await waitFor(() => expect(submit.getBoundingClientRect().bottom).toBeLessThanOrEqual(window.innerHeight))
    await expect(bar.getBoundingClientRect().top).toBeGreaterThanOrEqual(0)
  },
}

/** In right-to-left layouts the newest draft sits at the inline start, on the right. */
export const RightToLeft: Story = {
  globals: { direction: 'rtl' },
  play: async (context) => {
    const bar = await openStacked(context)
    const newest = within(bar).getByRole('button', { name: 'Draft 1: New customer' })
    const older = within(bar).getByRole('button', { name: 'Draft 2: New order' })
    await expect(newest.getBoundingClientRect().left).toBeGreaterThan(older.getBoundingClientRect().left)
  },
}
