import type { Meta, StoryObj } from '@storybook/react-vite'
import { expect, waitFor, within } from 'storybook/test'

import { NameForm } from '@/storyKit/demoForms'
import { DraftWorkspace } from '@/storyKit/draftWorkspace'
import { withOrderEntry } from '@/storyKit/orderEntry'
import { portal } from '@/storyKit/portal'
import { SeedDrafts } from '@/storyKit/seedDrafts'
import { withQueryClient } from '@/storyKit/withQueryClient'

import { DraftHost } from './DraftHost'
import { DraftTray, type DraftTrayProps } from './DraftTray'

const TrayWorkspace = ({ variant, seed = false }: DraftTrayProps & { seed?: boolean }) => (
  <DraftWorkspace
    header={
      <header className="flex h-14 items-center justify-between border-b px-6">
        <span className="font-semibold">Orders</span>
        <DraftTray variant={variant} />
      </header>
    }
  >
    {seed && (
      <SeedDrafts
        minimized
        drafts={['New order', 'New task'].map((title) => ({
          title,
          summary: title === 'New order' ? 'Northwind Traders · 3 lines' : undefined,
          render: (close) => <NameForm title={title} onClose={close} />,
        }))}
      />
    )}
    <DraftHost />
  </DraftWorkspace>
)

const meta = {
  title: 'Components/DraftStack/Tray',
  component: DraftTray,
  decorators: [withOrderEntry, withQueryClient],
  parameters: {
    layout: 'fullscreen',
    docs: {
      description: {
        component:
          'The app-header entry point back into minimized drafts. Hidden when nothing is in progress; a count badge pops once per change. The `button` variant resumes the stack and previews titles in its tooltip; the `menu` variant lists every draft with its summary and resumes the one picked. Render it inside `DraftStackProvider`.',
      },
    },
  },
  tags: ['autodocs'],
  render: (args) => <TrayWorkspace variant={args.variant} />,
  argTypes: { variant: { control: 'inline-radio', options: ['button', 'menu'] } },
} satisfies Meta<typeof DraftTray>

export default meta
type Story = StoryObj<typeof meta>

/** Appears once a draft is minimized; clicking resumes the stack. */
export const Button: Story = {
  play: async ({ canvas, canvasElement, userEvent }) => {
    const body = portal(canvasElement)
    await expect(canvas.queryByRole('button', { name: /drafts? in progress/ })).toBeNull()
    await userEvent.click(canvas.getByRole('button', { name: 'New order' }))
    await userEvent.click(await body.findByRole('button', { name: 'Minimize to drafts' }))
    const tray = await canvas.findByRole('button', { name: '1 draft in progress' })
    await expect(tray).toHaveTextContent('1')
    await userEvent.click(tray)
    await expect(await body.findByRole('dialog', { name: 'New order' })).toBeInTheDocument()
  },
}

/** Lists every draft with its summary and resumes the one picked. */
export const Menu: Story = {
  args: { variant: 'menu' },
  render: (args) => <TrayWorkspace variant={args.variant} seed />,
  play: async ({ canvas, canvasElement, userEvent }) => {
    const body = portal(canvasElement)
    await userEvent.click(await canvas.findByRole('button', { name: '2 drafts in progress' }))
    await expect(await body.findAllByRole('menuitem')).toHaveLength(2)
    await userEvent.click(body.getByRole('menuitem', { name: /Draft 2: New order/ }))
    await expect(await body.findByRole('dialog', { name: 'New order' })).toBeInTheDocument()
  },
}

/** The count follows the stack as drafts open and close. */
export const CountChanges: Story = {
  play: async ({ canvas, canvasElement, userEvent }) => {
    const body = portal(canvasElement)
    await userEvent.click(canvas.getByRole('button', { name: 'New order' }))
    await userEvent.click(await body.findByRole('button', { name: 'Add New customer' }))
    await userEvent.click(await body.findByRole('button', { name: 'Minimize to drafts' }))
    await userEvent.click(await canvas.findByRole('button', { name: '2 drafts in progress' }))
    await userEvent.click(await body.findByRole('button', { name: 'Close without saving' }))
    const header = within(canvasElement.querySelector('header') as HTMLElement)
    await waitFor(() => expect(header.getByRole('button', { name: '1 draft in progress', hidden: true })).toBeInTheDocument())
  },
}
