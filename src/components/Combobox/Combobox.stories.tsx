import { useState } from 'react'
import type { Meta, StoryObj } from '@storybook/react-vite'
import { expect, fn, waitFor } from 'storybook/test'

import { Button } from '@/components/ui/button'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog'
import { WAREHOUSES } from '@/storyKit/orderEntryData'
import { portal, waitForPopoverToClose } from '@/storyKit/portal'

import { Combobox, type ComboboxProps } from './Combobox'

function ControlledCombobox(args: ComboboxProps) {
  const [searchTerm, setSearchTerm] = useState(args.searchTerm)
  const [value, setValue] = useState(args.value)
  const [values, setValues] = useState(args.values ?? [])

  const handleSelect: ComboboxProps['onSelect'] = (option) => {
    args.onSelect(option)
    if (!args.multiple) {
      setValue(option?.value)
      return
    }
    if (option == null) return
    setValues((current) =>
      current.includes(option.value) ? current.filter((item) => item !== option.value) : [...current, option.value],
    )
  }

  return (
    <div className="grid w-72 gap-2">
      <label htmlFor="warehouse" className="text-sm font-medium">
        Warehouse
      </label>
      <Combobox
        {...args}
        id="warehouse"
        searchTerm={searchTerm}
        onSearchTermChange={(next) => {
          setSearchTerm(next)
          args.onSearchTermChange(next)
        }}
        value={value}
        values={values}
        selectedOptions={args.multiple ? WAREHOUSES.filter((option) => values.includes(option.value)) : undefined}
        onSelect={handleSelect}
      />
    </div>
  )
}

const meta = {
  title: 'Components/Combobox',
  component: Combobox,
  parameters: {
    layout: 'centered',
    docs: {
      description: {
        component: [
          'The presentational combobox every other combobox renders through: a trigger button, a modal popover with a search box, an option list with codes and descriptions, and a footer for paging, inline create, and a secondary action. Supports single and multiple selection, an "all" option, first-load skeletons, background refresh, errors with retry, and a blocked state that explains which parent field to fill first.',
          '**State.** It owns only whether it is open. The owner supplies the options, the search term, and the selection, so the same component serves local lists (`LocalCombobox`) and server-paged search (`RemoteCombobox`) without branching.',
          '**Optimization.** It renders the options it is given and never filters, so search cost lives with the owner, who can index once. Skeletons show only on first load; a refresh keeps the current rows visible with a spinner instead of blanking the list.',
        ].join('\n\n'),
      },
    },
  },
  tags: ['autodocs'],
  render: (args) => <ControlledCombobox {...args} />,
  args: {
    options: WAREHOUSES,
    searchTerm: '',
    onSelect: fn(),
    onSearchTermChange: fn(),
    onOpenChange: fn(),
    onRetry: fn(),
    onLoadMore: fn(),
  },
  argTypes: {
    appearance: { control: 'select', options: ['field', 'action', 'cell'] },
    isSaving: { control: 'boolean' },
    multiple: { control: 'boolean' },
    isLoading: { control: 'boolean' },
    isRefreshing: { control: 'boolean' },
    isLoadingMore: { control: 'boolean' },
    hasMore: { control: 'boolean' },
    disabled: { control: 'boolean' },
    error: { control: 'text' },
    blockedHint: { control: 'text' },
    placeholder: { control: 'text' },
    emptyLabel: { control: 'text' },
  },
} satisfies Meta<typeof Combobox>

export default meta
type Story = StoryObj<typeof meta>

/** Opens on click, focuses the search box, and closes after a pick. */
export const Default: Story = {
  play: async ({ args, canvas, canvasElement, userEvent }) => {
    const body = portal(canvasElement)
    await userEvent.click(canvas.getByRole('combobox', { name: 'Warehouse' }))
    await expect(body.getByPlaceholderText('Search…')).toHaveFocus()
    await userEvent.click(body.getByRole('option', { name: /North depot/ }))
    await expect(args.onSelect).toHaveBeenCalledWith(expect.objectContaining({ value: 'wh-north' }))
    await expect(await canvas.findByRole('combobox', { name: 'Warehouse' })).toHaveAttribute('aria-expanded', 'false')
  },
}

/** Options with a mono code badge and a muted description line. */
export const DescriptionsAndCodes: Story = {}

/** An "all" row at the top clears the selection by selecting `undefined`. */
export const AllOption: Story = {
  args: { allOption: { label: 'All warehouses' }, value: 'wh-north' },
  play: async ({ args, canvas, canvasElement, userEvent }) => {
    const body = portal(canvasElement)
    await userEvent.click(canvas.getByRole('combobox', { name: 'Warehouse' }))
    await userEvent.click(body.getByRole('option', { name: 'All warehouses' }))
    await expect(args.onSelect).toHaveBeenCalledWith(undefined)
    await waitForPopoverToClose(canvasElement)
  },
}

/** Typing is forwarded to the owner; the combobox itself never filters. */
export const ForwardsTypingWithoutFiltering: Story = {
  play: async ({ args, canvas, canvasElement, userEvent }) => {
    const body = portal(canvasElement)
    await userEvent.click(canvas.getByRole('combobox', { name: 'Warehouse' }))
    await userEvent.type(body.getByPlaceholderText('Search…'), 'zz')
    await expect(args.onSearchTermChange).toHaveBeenLastCalledWith('zz')
    await expect(body.getAllByRole('option')).toHaveLength(6)
  },
}

/** Multiple selection stays open after each pick and shows removable chips. */
export const Multiple: Story = {
  args: { multiple: true, values: ['wh-north'] },
  play: async ({ args, canvas, canvasElement, userEvent }) => {
    const body = portal(canvasElement)
    await userEvent.click(canvas.getByRole('combobox', { name: 'Warehouse' }))
    await userEvent.click(body.getByRole('option', { name: /South yard/ }))
    await expect(args.onSelect).toHaveBeenCalledWith(expect.objectContaining({ value: 'wh-south' }))
    await waitFor(() => expect(body.getByRole('listbox')).toBeVisible())
    await userEvent.keyboard('{Escape}')
    await waitForPopoverToClose(canvasElement)
    await userEvent.click(await canvas.findByRole('button', { name: 'Remove North depot' }))
    await expect(args.onSelect).toHaveBeenLastCalledWith(expect.objectContaining({ value: 'wh-north' }))
  },
}

/** First load shows skeleton rows instead of an empty list. */
export const FirstLoad: Story = {
  args: { isLoading: true, options: [] },
  play: async ({ canvas, canvasElement, userEvent }) => {
    const body = portal(canvasElement)
    await userEvent.click(canvas.getByRole('combobox', { name: 'Warehouse' }))
    await expect(body.getAllByTestId('combobox-skeleton')).toHaveLength(3)
  },
}

/** A background refresh keeps the rows visible with a spinner in the search box. */
export const Refreshing: Story = {
  args: { isRefreshing: true },
}

/** A failed load shows the server's message and a retry button. */
export const ErrorWithRetry: Story = {
  args: { error: 'Couldn’t load warehouses. Check your connection and try again.', options: [] },
  play: async ({ args, canvas, canvasElement, userEvent }) => {
    const body = portal(canvasElement)
    await userEvent.click(canvas.getByRole('combobox', { name: 'Warehouse' }))
    await waitFor(() => expect(body.getByText('Couldn’t load warehouses. Check your connection and try again.')).toBeVisible())
    await userEvent.click(body.getByRole('button', { name: 'Try again' }))
    await expect(args.onRetry).toHaveBeenCalledOnce()
  },
}

/** The empty state names the term that found nothing. */
export const NoResultsForTerm: Story = {
  args: { searchTerm: 'zz', options: [] },
  play: async ({ canvas, canvasElement, userEvent }) => {
    const body = portal(canvasElement)
    await userEvent.click(canvas.getByRole('combobox', { name: 'Warehouse' }))
    await waitFor(() => expect(body.getByText('No results for “zz”')).toBeVisible())
  },
}

/** A footer button loads the next page without selecting anything or closing. */
export const LoadMore: Story = {
  args: { options: WAREHOUSES.slice(0, 5), totalCount: 12, hasMore: true },
  play: async ({ args, canvas, canvasElement, userEvent }) => {
    const body = portal(canvasElement)
    await userEvent.click(canvas.getByRole('combobox', { name: 'Warehouse' }))
    await userEvent.click(body.getByRole('button', { name: 'Load more (7 left)' }))
    await expect(args.onLoadMore).toHaveBeenCalledOnce()
    await expect(args.onSelect).not.toHaveBeenCalled()
    await waitFor(() => expect(body.getByRole('listbox')).toBeVisible())
  },
}

/** Inline create is named after the typed term, closes the popover, and commits nothing. */
export const CreateAction: Story = {
  args: { createAction: { label: 'New warehouse', onTrigger: fn() } },
  play: async ({ args, canvas, canvasElement, userEvent }) => {
    const body = portal(canvasElement)
    const trigger = canvas.getByRole('combobox', { name: 'Warehouse' })
    await userEvent.click(trigger)
    await waitFor(() => expect(body.getByRole('button', { name: 'New warehouse' })).toBeVisible())
    await userEvent.type(body.getByPlaceholderText('Search…'), 'Dock 9')
    await userEvent.click(body.getByRole('button', { name: 'Create “Dock 9”' }))
    await expect(args.createAction?.onTrigger).toHaveBeenCalledOnce()
    await waitFor(() => expect(trigger).toHaveAttribute('aria-expanded', 'false'))
    await expect(args.onSelect).not.toHaveBeenCalled()
    await waitForPopoverToClose(canvasElement)
  },
}

/** A secondary footer action closes the popover and runs its handler. */
export const FooterAction: Story = {
  args: { footerAction: { label: 'Manage warehouses', onTrigger: fn() } },
  play: async ({ args, canvas, canvasElement, userEvent }) => {
    const body = portal(canvasElement)
    const trigger = canvas.getByRole('combobox', { name: 'Warehouse' })
    await userEvent.click(trigger)
    await userEvent.click(body.getByRole('button', { name: 'Manage warehouses' }))
    await expect(args.footerAction?.onTrigger).toHaveBeenCalledOnce()
    await waitFor(() => expect(trigger).toHaveAttribute('aria-expanded', 'false'))
    await waitForPopoverToClose(canvasElement)
  },
}

/** Blocked by a parent field: focusable, refuses to open, and explains why. */
export const BlockedByParent: Story = {
  args: { disabled: true, blockedHint: 'Select a region first' },
  play: async ({ canvas, canvasElement, userEvent }) => {
    const body = portal(canvasElement)
    const trigger = canvas.getByRole('combobox', { name: 'Warehouse' })
    await expect(trigger).toHaveAttribute('aria-disabled', 'true')
    await expect(trigger).not.toBeDisabled()
    await userEvent.click(trigger)
    await expect(body.queryByRole('listbox')).toBeNull()
    const hintID = trigger.getAttribute('aria-describedby') ?? ''
    await expect(canvasElement.ownerDocument.getElementById(hintID)).toHaveTextContent('Select a region first')
  },
}

/** Plainly disabled: a native disabled button. */
export const Disabled: Story = {
  args: { disabled: true },
  play: async ({ canvas }) => {
    await expect(canvas.getByRole('combobox', { name: 'Warehouse' })).toBeDisabled()
  },
}

/** Inside a dialog the search box still takes focus and picking keeps the dialog open. */
export const InsideDialog: Story = {
  render: (args) => (
    <Dialog>
      <DialogTrigger asChild>
        <Button>Open dialog</Button>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Move stock</DialogTitle>
          <DialogDescription>Pick the warehouse the stock moves to.</DialogDescription>
        </DialogHeader>
        <ControlledCombobox {...args} />
      </DialogContent>
    </Dialog>
  ),
  play: async ({ args, canvas, canvasElement, userEvent }) => {
    const body = portal(canvasElement)
    await userEvent.click(canvas.getByRole('button', { name: 'Open dialog' }))
    await userEvent.click(await body.findByRole('combobox', { name: 'Warehouse' }))
    await expect(body.getByPlaceholderText('Search…')).toHaveFocus()
    await userEvent.click(body.getByRole('option', { name: /East dock/ }))
    await expect(args.onSelect).toHaveBeenCalledWith(expect.objectContaining({ value: 'wh-east' }))
    await expect(body.getByRole('dialog')).toBeInTheDocument()
  },
}

/** An option that cannot be picked stays in the list and says why, so nobody wonders where it went. */
export const UnpickableOption: Story = {
  args: { options: WAREHOUSES.map((option) => (option.value === 'wh-north' ? { ...option, disabledReason: 'Added' } : option)) },
  play: async ({ args, canvas, canvasElement, userEvent }) => {
    const body = portal(canvasElement)
    await userEvent.click(canvas.getByRole('combobox', { name: 'Warehouse' }))
    const added = await body.findByRole('option', { name: /North depot.*Added/ })
    await expect(added).toHaveAttribute('aria-disabled', 'true')
    await userEvent.keyboard('{Enter}')
    await expect(args.onSelect).toHaveBeenCalledOnce()
    await expect(args.onSelect).toHaveBeenCalledWith(expect.objectContaining({ value: 'wh-northgate' }))
    await waitForPopoverToClose(canvasElement)
  },
}

/** An "Add …" button instead of a field, for adding to a list. It has no value of its own. */
export const ActionAppearance: Story = {
  render: (args) => <Combobox {...args} />,
  args: { appearance: 'action', placeholder: 'Add warehouse' },
  play: async ({ args, canvas, canvasElement, userEvent }) => {
    const body = portal(canvasElement)
    const trigger = canvas.getByRole('button', { name: 'Add warehouse' })
    await userEvent.click(trigger)
    await userEvent.click(await body.findByRole('option', { name: /East dock/ }))
    await expect(args.onSelect).toHaveBeenCalledWith(expect.objectContaining({ value: 'wh-east' }))
    await waitForPopoverToClose(canvasElement)
    await expect(trigger).toHaveFocus()
  },
}

/** A table value that opens its own choices. Its name carries both the field and the value. */
export const CellAppearance: Story = {
  render: (args) => <Combobox {...args} />,
  args: { appearance: 'cell', triggerLabel: 'Warehouse for order SO-1042', value: 'wh-east' },
  play: async ({ canvas }) => {
    await expect(canvas.getByRole('button', { name: 'Warehouse for order SO-1042: East dock' })).toBeVisible()
  },
}

/** While a pick is saved, the trigger shows a spinner and ignores presses, but keeps focus. */
export const Saving: Story = {
  render: (args) => <Combobox {...args} />,
  args: { appearance: 'cell', triggerLabel: 'Warehouse for order SO-1042', value: 'wh-east', isSaving: true },
  play: async ({ canvas, canvasElement, userEvent }) => {
    const trigger = canvas.getByRole('button', { name: /East dock/ })
    await userEvent.click(trigger)
    await expect(trigger).toHaveFocus()
    await expect(trigger).toHaveAttribute('aria-disabled', 'true')
    await expect(portal(canvasElement).queryByRole('listbox')).toBeNull()
  },
}

/** Mirrored for right-to-left layouts. */
export const RightToLeft: Story = {
  globals: { direction: 'rtl' },
}
