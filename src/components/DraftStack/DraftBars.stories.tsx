import type { Meta, StoryObj } from '@storybook/react-vite'
import { expect, fn, waitFor, within } from 'storybook/test'

import { NameForm } from '@/storyKit/demoForms'
import { withDraftWorkspace } from '@/storyKit/draftWorkspace'
import { withOrderEntry } from '@/storyKit/orderEntry'
import { portal } from '@/storyKit/portal'
import { SeedDrafts } from '@/storyKit/seedDrafts'
import { withQueryClient } from '@/storyKit/withQueryClient'

import { DraftHost, type DraftHostProps } from './DraftHost'
import type { OpenDraftInput } from './useOpenDraft'

type StoryArgs = DraftHostProps & {
  /** Most drafts open at once; read when the provider mounts. */
  limit?: number
  /** Called with a draft's title when its form submits. */
  onSubmitDraft?: (title: string) => void
}

type Seed = { title: string; openerIndex?: number }

const DEFAULT_SEED: Seed[] = [
  { title: 'New order' },
  { title: 'New customer', openerIndex: 0 },
  { title: 'New city', openerIndex: 1 },
  { title: 'New task' },
]

const LAYER_SEED: Seed[] = ['Order A', 'Order B', 'Order C', 'Order D', 'Order E', 'Order F'].map((title) => ({ title }))

const toDrafts = (seed: Seed[], onSubmitDraft?: (title: string) => void): Array<OpenDraftInput & { openerIndex?: number }> =>
  seed.map(({ title, openerIndex }) => ({
    title,
    openerIndex,
    render: (close) => <NameForm title={title} onSubmit={onSubmitDraft} onClose={close} />,
  }))

const seeded = (seed: Seed[], activeIndex?: number) => (args: StoryArgs) => (
  <>
    <SeedDrafts drafts={toDrafts(seed, args.onSubmitDraft)} activeIndex={activeIndex} />
    <DraftHost bar={args.bar} dismiss={args.dismiss} />
  </>
)

const barOf = (canvasElement: HTMLElement) => portal(canvasElement).findByRole('navigation', { name: 'Open drafts' })

const meta = {
  title: 'Components/DraftStack/Bars',
  component: DraftHost,
  decorators: [withDraftWorkspace, withOrderEntry, withQueryClient],
  parameters: {
    layout: 'fullscreen',
    docs: {
      description: {
        component:
          'Four styles of the bar that answers "where am I, what’s waiting, and how do I get back". **Numbered** is the most compact; **Tabs** fuse to the card and can close any draft; **Breadcrumb** shows how the active draft was reached and tucks unrelated drafts into a menu; **Layers** stacks paused drafts as card slivers. All share one prop contract (`DraftBarProps`) and declare the room they need above the card, so the host recenters the dialog for each.',
      },
    },
  },
  tags: ['autodocs'],
  render: seeded(DEFAULT_SEED, 2),
  args: { onSubmitDraft: fn() },
  argTypes: {
    bar: { control: 'select', options: ['numbered', 'tabs', 'breadcrumb', 'layers'] },
    dismiss: { control: 'inline-radio', options: ['close', 'minimize'] },
  },
} satisfies Meta<StoryArgs>

export default meta
type Story = StoryObj<typeof meta>

/** Numbered chips, newest first; the active chip is underlined. */
export const Numbered: Story = {
  args: { bar: 'numbered' },
  play: async ({ canvasElement, userEvent }) => {
    const body = portal(canvasElement)
    const bar = await barOf(canvasElement)
    await expect(within(bar).getAllByRole('button')).toHaveLength(4)
    await expect(within(bar).getByRole('button', { name: 'Draft 2: New city' })).toHaveAttribute('aria-current', 'true')
    await userEvent.click(within(bar).getByRole('button', { name: 'Draft 3: New customer' }))
    await expect(await body.findByRole('dialog', { name: 'New customer' })).toBeInTheDocument()
    await expect(within(bar).getByRole('button', { name: 'Draft 3: New customer' })).toHaveAttribute('aria-current', 'true')
  },
}

/** Folder tabs fused to the card, oldest first, each with its own close button. */
export const Tabs: Story = {
  args: { bar: 'tabs' },
  play: async ({ canvas, canvasElement, userEvent }) => {
    const body = portal(canvasElement)
    const bar = await barOf(canvasElement)
    const tabs = within(bar).getAllByRole('button', { name: /^New / })
    await expect(tabs.map((tab) => tab.textContent)).toEqual(['New order', 'New customer', 'New city', 'New task'])
    await userEvent.click(within(bar).getByRole('button', { name: 'New order' }))
    await expect(await body.findByRole('dialog', { name: 'New order' })).toBeInTheDocument()
    await userEvent.click(within(bar).getByRole('button', { name: 'Close “New task” without saving' }))
    await waitFor(() => expect(canvas.getByText('Drafts: 3')).toBeInTheDocument())
  },
}

/** The active draft's lineage as crumbs; unrelated drafts wait in a menu. */
export const Breadcrumb: Story = {
  args: { bar: 'breadcrumb' },
  play: async ({ canvasElement, userEvent }) => {
    const body = portal(canvasElement)
    const bar = await barOf(canvasElement)
    const crumbs = within(bar).getAllByRole('listitem').map((item) => item.textContent)
    await expect(crumbs.slice(0, 3)).toEqual(['New order', 'New customer', 'New city'])
    await expect(within(bar).getByText('New city')).toHaveAttribute('aria-current', 'page')
    await userEvent.click(within(bar).getByRole('button', { name: '1 more draft' }))
    await userEvent.click(await body.findByRole('menuitem', { name: /New task/ }))
    await expect(await body.findByRole('dialog', { name: 'New task' })).toBeInTheDocument()
  },
}

/** Up to three paused drafts as card slivers above the active card; the rest in a menu. */
export const Layers: Story = {
  args: { bar: 'layers', limit: 6 },
  render: seeded(LAYER_SEED),
  play: async ({ canvasElement, userEvent }) => {
    const body = portal(canvasElement)
    const bar = await barOf(canvasElement)
    const slivers = within(bar).getAllByRole('button', { name: /Order/ })
    await expect(slivers).toHaveLength(3)
    await expect(within(bar).getByRole('button', { name: '2 more drafts' })).toBeInTheDocument()
    await userEvent.click(slivers[0] as HTMLElement)
    await expect(await body.findByRole('dialog', { name: 'Order E' })).toBeInTheDocument()
  },
}

/** Closing a draft's opener leaves the child usable; saving it selects into nothing and throws nothing. */
export const ClosingOpenerKeepsChildUsable: Story = {
  args: { bar: 'tabs' },
  render: seeded(DEFAULT_SEED.slice(0, 2)),
  play: async ({ args, canvas, canvasElement, userEvent }) => {
    const body = portal(canvasElement)
    const bar = await barOf(canvasElement)
    await userEvent.click(within(bar).getByRole('button', { name: 'Close “New order” without saving' }))
    await expect(await body.findByRole('dialog', { name: 'New customer' })).toBeInTheDocument()
    await userEvent.click(body.getByRole('button', { name: 'Save' }))
    await expect(args.onSubmitDraft).toHaveBeenCalledWith('New customer')
    await waitFor(() => expect(body.queryByRole('dialog')).toBeNull())
    await expect(canvas.getByText('Drafts: 0')).toBeInTheDocument()
  },
}

/** Try every bar style and dismiss mode. */
export const Playground: Story = {
  args: { bar: 'numbered', dismiss: 'close' },
}
