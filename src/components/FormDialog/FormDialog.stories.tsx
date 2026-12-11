import { type ComponentProps, useState } from 'react'
import type { Meta, StoryObj } from '@storybook/react-vite'
import { expect, fn, waitFor } from 'storybook/test'

import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { OrderForm } from '@/storyKit/demoForms'
import { withOrderEntry } from '@/storyKit/orderEntry'
import { portal, waitForPopoverToClose } from '@/storyKit/portal'
import { withLargeText } from '@/storyKit/withLargeText'
import { withQueryClient } from '@/storyKit/withQueryClient'

import { FormDialog } from './FormDialog'

type FormDialogStoryProps = Omit<ComponentProps<typeof FormDialog>, 'open' | 'onClose' | 'children'> & {
  /** Number of filler fields, to show the scrolling body. */
  fieldCount?: number
}

function NewCustomerDialog({ fieldCount = 1, ...args }: FormDialogStoryProps) {
  const [isOpen, setIsOpen] = useState(false)
  return (
    <>
      <Button type="button" onClick={() => setIsOpen(true)}>
        New customer
      </Button>
      <FormDialog {...args} open={isOpen} onClose={() => setIsOpen(false)}>
        {Array.from({ length: fieldCount }, (_, index) => {
          const id = `customer-field-${index}`
          return (
            <div key={id} className="grid gap-2">
              <label htmlFor={id} className="text-sm font-medium">
                {index === 0 ? 'Name' : `Note ${index}`}
              </label>
              <Input id={id} />
            </div>
          )
        })}
      </FormDialog>
    </>
  )
}

const pageSubmit = fn()

const openDialog = async (canvas: { getByRole: (role: string, options: { name: string }) => HTMLElement }, userEvent: { click: (element: HTMLElement) => Promise<void> }) => {
  await userEvent.click(canvas.getByRole('button', { name: 'New customer' }))
}

const expectActionsInViewport = async (canvasElement: HTMLElement) => {
  const body = portal(canvasElement)
  const dialogBody = canvasElement.ownerDocument.querySelector('[data-slot="form-dialog-body"]') as HTMLElement
  await waitFor(() => expect(dialogBody.scrollHeight).toBeGreaterThan(dialogBody.clientHeight))
  const submit = body.getByRole('button', { name: 'Create customer' })
  await waitFor(() => expect(submit.getBoundingClientRect().bottom).toBeLessThanOrEqual(window.innerHeight))
}

const meta = {
  title: 'Components/FormDialog',
  component: FormDialog,
  parameters: {
    layout: 'centered',
    docs: {
      description: {
        component: [
          'The create/edit dialog shell for data-entry screens: a title and optional description, a body that scrolls on its own, the server error pinned next to the actions, and Cancel/Submit buttons that never leave the viewport. Its `<form>` stops submit from bubbling, so a dialog opened from inside a page form never submits the page.',
          '**State.** A stateless shell. The form inside owns its values; the caller owns `open`, `isPending`, and `error`. Any thrown value is turned into one human message by `getErrorMessage`, once.',
          '**Optimization.** Only the body scrolls — the header, error, and actions stay put — so long forms and enlarged text never push the submit button off screen, and no layout is measured in JavaScript.',
        ].join('\n\n'),
      },
    },
  },
  tags: ['autodocs'],
  render: (args) => <NewCustomerDialog {...args} />,
  args: {
    open: false,
    onClose: fn(),
    children: null,
    title: 'New customer',
    description: 'Customers can be picked on orders as soon as they are saved.',
    submitLabel: 'Create customer',
    pendingLabel: 'Saving…',
    onSubmit: fn(),
  },
} satisfies Meta<typeof FormDialog>

export default meta
type Story = StoryObj<typeof meta>

/** Opens from a button, takes input, and submits once. */
export const Default: Story = {
  play: async ({ args, canvas, canvasElement, userEvent }) => {
    const body = portal(canvasElement)
    await openDialog(canvas, userEvent)
    await expect(await body.findByRole('dialog', { name: 'New customer' })).toBeInTheDocument()
    await userEvent.type(body.getByLabelText('Name'), 'Harbor Supply')
    await userEvent.click(body.getByRole('button', { name: 'Create customer' }))
    await expect(args.onSubmit).toHaveBeenCalledOnce()
  },
}

/** While saving, the submit button is disabled and says so. */
export const Pending: Story = {
  args: { isPending: true },
  play: async ({ canvas, canvasElement, userEvent }) => {
    const body = portal(canvasElement)
    await openDialog(canvas, userEvent)
    const submit = await body.findByRole('button', { name: 'Saving…' })
    await expect(submit).toBeDisabled()
  },
}

/** The server's message sits next to the actions, outside the scrolling body. */
export const ServerError: Story = {
  args: {
    error: new Error(
      'A customer named “Harbor Supply” already exists. Use a different name or open the existing record.',
    ),
  },
  play: async ({ canvas, canvasElement, userEvent }) => {
    const body = portal(canvasElement)
    await openDialog(canvas, userEvent)
    const alert = await body.findByRole('alert')
    await expect(alert).toHaveTextContent(
      'A customer named “Harbor Supply” already exists. Use a different name or open the existing record.',
    )
    await expect(alert.closest('[data-slot="form-dialog-body"]')).toBeNull()
  },
}

/** A long form scrolls inside the body while the actions stay on screen. */
export const LongForm: Story = {
  render: (args) => <NewCustomerDialog {...args} fieldCount={24} />,
  play: async ({ canvas, canvasElement, userEvent }) => {
    await openDialog(canvas, userEvent)
    await expectActionsInViewport(canvasElement)
  },
}

/** At 150% root text the actions still stay inside the viewport. */
export const LargeText: Story = {
  ...LongForm,
  decorators: [withLargeText],
}

/** Submitting the dialog never submits a page form it was opened from. */
export const SubmitDoesNotBubble: Story = {
  render: (args) => (
    <form
      onSubmit={(event) => {
        event.preventDefault()
        pageSubmit()
      }}
    >
      <NewCustomerDialog {...args} />
    </form>
  ),
  play: async ({ args, canvas, canvasElement, userEvent }) => {
    pageSubmit.mockClear()
    const body = portal(canvasElement)
    await openDialog(canvas, userEvent)
    await userEvent.click(await body.findByRole('button', { name: 'Create customer' }))
    await expect(args.onSubmit).toHaveBeenCalledOnce()
    await expect(pageSubmit).not.toHaveBeenCalled()
  },
}

/** Comboboxes inside the dialog pick without closing it. */
export const WithComboboxes: Story = {
  decorators: [withQueryClient, withOrderEntry],
  render: () => {
    const [isOpen, setIsOpen] = useState(false)
    return (
      <>
        <Button onClick={() => setIsOpen(true)}>New order</Button>
        <OrderForm open={isOpen} onClose={() => setIsOpen(false)} />
      </>
    )
  },
  play: async ({ canvas, canvasElement, userEvent }) => {
    const body = portal(canvasElement)
    await userEvent.click(canvas.getByRole('button', { name: 'New order' }))
    await userEvent.click(await body.findByRole('combobox', { name: 'Warehouse' }))
    await userEvent.click(await body.findByRole('option', { name: /East dock/ }))
    await waitForPopoverToClose(canvasElement)
    await expect(body.getByRole('dialog', { name: 'New order' })).toBeInTheDocument()
    await expect(body.getByRole('combobox', { name: 'Warehouse' })).toHaveTextContent('East dock')
  },
}
