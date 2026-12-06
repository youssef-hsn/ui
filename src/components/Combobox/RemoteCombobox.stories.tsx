import { useState } from 'react'
import type { Meta, StoryObj } from '@storybook/react-vite'
import { expect, fn, waitFor, within } from 'storybook/test'

import { Button } from '@/components/ui/button'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog'
import { CityForm, CustomerForm, OrderForm } from '@/storyKit/demoForms'
import { DraftWorkspace } from '@/storyKit/draftWorkspace'
import { createFakeSource, type FakeSourceConfig } from '@/storyKit/fakeSource'
import { SeedDrafts } from '@/storyKit/seedDrafts'
import { DraftHost } from '@/components/DraftStack/DraftHost'
import { FormDialog } from '@/components/FormDialog/FormDialog'
import { customerToOption, useOrderEntry, withOrderEntry } from '@/storyKit/orderEntry'
import { type Customer, makeCustomers } from '@/storyKit/orderEntryData'
import { portal, waitForPopoverToClose } from '@/storyKit/portal'
import { withQueryClient } from '@/storyKit/withQueryClient'

import type { ComboboxFetchInput, ComboboxOption, ComboboxSource } from './comboboxTypes'
import { normalizeSearchText } from './filterOptions'
import { LocalCombobox } from './LocalCombobox'
import { RemoteCombobox, type RemoteComboboxProps } from './RemoteCombobox'

type StoryArgs = RemoteComboboxProps<Customer> & {
  /** Spy on every page request the field makes. */
  onFetch: (input: ComboboxFetchInput) => void
  /** Simulated server latency, fixed or per search term. */
  latencyMs?: FakeSourceConfig<Customer>['latencyMs']
  /** Makes the simulated server fail with a message. */
  failWith?: FakeSourceConfig<Customer>['failWith']
}

const DOCS_CUSTOMERS = makeCustomers(48)
const DOCS_SOURCE = createFakeSource({
  key: ['customers-docs'],
  items: () => DOCS_CUSTOMERS,
  toOption: customerToOption,
  searchText: (customer) => `${customer.name} ${customer.code}`,
})

const sleep = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms))

function useSpiedCustomerSource({ onFetch, latencyMs, failWith }: StoryArgs): ComboboxSource<Customer> {
  const [source] = useState(() => {
    const customers = makeCustomers(48)
    const base = createFakeSource({
      key: ['customers'],
      items: () => customers,
      toOption: customerToOption,
      searchText: (customer) => `${customer.name} ${customer.code}`,
      latencyMs,
      failWith,
    })
    return {
      ...base,
      fetchPage: (input: ComboboxFetchInput) => {
        onFetch(input)
        return base.fetchPage(input)
      },
    }
  })
  return source
}

function CustomerField(args: StoryArgs) {
  const source = useSpiedCustomerSource(args)
  const [value, setValue] = useState<string>()
  const [values, setValues] = useState<string[]>([])

  const handleSelect = (option: ComboboxOption | undefined) => {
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
      <label htmlFor="customer" className="text-sm font-medium">
        Customer
      </label>
      <RemoteCombobox
        id="customer"
        source={source}
        value={value}
        values={values}
        multiple={args.multiple}
        onSelect={handleSelect}
      />
    </div>
  )
}

function RegionCityFields({ onSelect }: StoryArgs) {
  const { regions, cities } = useOrderEntry()
  const [regionID, setRegionID] = useState<string>()
  const [cityID, setCityID] = useState<string>()

  return (
    <div className="grid w-72 gap-4">
      <div className="grid gap-2">
        <label htmlFor="region" className="text-sm font-medium">
          Region
        </label>
        <LocalCombobox
          id="region"
          options={regions}
          value={regionID}
          onSelect={(option) => {
            setRegionID(option?.value)
            setCityID(undefined)
          }}
        />
      </div>
      <div className="grid gap-2">
        <label htmlFor="city" className="text-sm font-medium">
          City
        </label>
        <RemoteCombobox
          id="city"
          source={cities(regionID)}
          value={cityID}
          onSelect={(option) => {
            onSelect(option)
            setCityID(option?.value)
          }}
        />
      </div>
    </div>
  )
}

function CreatableCustomerField({ onSelect, withRenderer = true }: StoryArgs & { withRenderer?: boolean }) {
  const { customers } = useOrderEntry()
  const [value, setValue] = useState<string>()
  return (
    <div className="grid w-72 gap-2">
      <label htmlFor="customer" className="text-sm font-medium">
        Customer
      </label>
      <RemoteCombobox
        id="customer"
        source={customers}
        value={value}
        onSelect={(option) => {
          onSelect(option)
          setValue(option?.value)
        }}
        createLabel="New customer"
        renderCreateDialog={
          withRenderer
            ? ({ searchTerm, onCreated, onCancel }) => (
                <CustomerForm initialName={searchTerm} onCreated={onCreated} onClose={onCancel} />
              )
            : undefined
        }
      />
    </div>
  )
}

function BlockedCreatableCity({ onSelect }: StoryArgs) {
  const { cities } = useOrderEntry()
  return (
    <div className="grid w-72 gap-2">
      <label htmlFor="city" className="text-sm font-medium">
        City
      </label>
      <RemoteCombobox
        id="city"
        source={cities(undefined)}
        onSelect={onSelect}
        createLabel="New city"
        renderCreateDialog={({ searchTerm, onCreated, onCancel }) => (
          <CityForm initialName={searchTerm} regionID="" onCreated={onCreated} onClose={onCancel} />
        )}
      />
    </div>
  )
}


function OpenerWithCustomerField({ onSelect, onClose }: { onSelect: (option: ComboboxOption | undefined) => void; onClose: () => void }) {
  const { customers } = useOrderEntry()
  return (
    <FormDialog open onClose={onClose} title="New order" submitLabel="Create order" pendingLabel="Creating…" onSubmit={onClose}>
      <div className="grid gap-2">
        <label htmlFor="opener-customer" className="text-sm font-medium">
          Customer
        </label>
        <RemoteCombobox
          id="opener-customer"
          source={customers}
          onSelect={onSelect}
          createLabel="New customer"
          renderCreateDialog={({ searchTerm, onCreated, onCancel }) => (
            <CustomerForm initialName={searchTerm} onCreated={onCreated} onClose={onCancel} />
          )}
        />
      </div>
    </FormDialog>
  )
}

const OrderDraftWorkspace = () => (
  <DraftWorkspace>
    <SeedDrafts drafts={[{ title: 'New order', render: (close) => <OrderForm open onClose={close} /> }]} />
    <DraftHost />
  </DraftWorkspace>
)

const createFromSearch = async (
  body: ReturnType<typeof portal>,
  userEvent: { click: (element: Element) => Promise<void>; type: (element: Element, text: string) => Promise<void> },
  trigger: HTMLElement,
  name: string,
) => {
  await userEvent.click(trigger)
  await userEvent.type(await body.findByPlaceholderText('Search…'), name)
  await userEvent.click(await body.findByRole('button', { name: `Create “${name}”` }))
}

const meta = {
  title: 'Components/RemoteCombobox',
  component: RemoteCombobox,
  decorators: [withQueryClient, withOrderEntry],
  parameters: {
    layout: 'centered',
    docs: {
      description: {
        component: [
          'A combobox over a server-backed source that grows with your data: customers, products, cities. Search is debounced and cancellable, results arrive in 5-row pages that grow on demand, picked labels survive any search, and a source can be blocked until a parent field is filled.',
          '**State.** It owns only the search term. TanStack Query owns the pages, picked options are snapshotted when picked so their labels survive paging and searching, and the form owns the IDs. See Patterns/Comboboxes for the full ownership map.',
          '**Optimization.** One query key per scope, term, and page size; a 300 ms debounce; `signal` aborts superseded requests; previous results stay visible while typing (same scope only); a 5-minute `staleTime` reuses pages on reopen. Define sources at module scope so `toOption` stays stable. See Patterns/Comboboxes.',
        ].join('\n\n'),
      },
    },
  },
  tags: ['autodocs'],
  render: (args) => <CustomerField {...args} />,
  args: { source: DOCS_SOURCE, onSelect: fn(), onFetch: fn() },
  argTypes: { source: { control: false } },
} satisfies Meta<StoryArgs>

export default meta
type Story = StoryObj<typeof meta>

/** Pages of five, with typing debounced into a single request. */
export const Default: Story = {
  play: async ({ args, canvas, canvasElement, userEvent }) => {
    const body = portal(canvasElement)
    await userEvent.click(canvas.getByRole('combobox', { name: 'Customer' }))
    await waitFor(() => expect(body.getAllByRole('option')).toHaveLength(5))
    await userEvent.type(body.getByPlaceholderText('Search…'), 'har')
    await sleep(400)
    const searches = fetchCalls(args.onFetch).filter((input) => input.searchTerm !== '')
    await expect(searches.map((input) => input.searchTerm)).toEqual(['har'])
  },
}

/** "Load more" appends the next page without selecting anything. */
export const LoadMore: Story = {
  play: async ({ args, canvas, canvasElement, userEvent }) => {
    const body = portal(canvasElement)
    await userEvent.click(canvas.getByRole('combobox', { name: 'Customer' }))
    await userEvent.click(await body.findByRole('button', { name: 'Load more (43 left)' }))
    await waitFor(() => expect(body.getAllByRole('option')).toHaveLength(10))
    await expect(args.onSelect).not.toHaveBeenCalled()
  },
}

/** A picked label stays in the trigger even when a search no longer returns it. */
export const KeepsPickedLabel: Story = {
  play: async ({ canvas, canvasElement, userEvent }) => {
    const body = portal(canvasElement)
    const trigger = canvas.getByRole('combobox', { name: 'Customer' })
    await userEvent.click(trigger)
    const [first] = await body.findAllByRole('option')
    const label = first?.querySelector('.truncate')?.textContent ?? ''
    await userEvent.click(first as HTMLElement)
    await waitForPopoverToClose(canvasElement)
    await userEvent.click(trigger)
    await userEvent.type(body.getByPlaceholderText('Search…'), 'zzz')
    await waitFor(() => expect(body.getByText('No results for “zzz”')).toBeInTheDocument())
    await userEvent.keyboard('{Escape}')
    await waitForPopoverToClose(canvasElement)
    await expect(trigger).toHaveTextContent(label)
  },
}

/** A dependent field stays blocked until its parent is set, and never shows the old parent's options. */
export const BlockedByParent: Story = {
  render: (args) => <RegionCityFields {...args} />,
  play: async ({ canvas, canvasElement, userEvent }) => {
    const body = portal(canvasElement)
    const city = canvas.getByRole('combobox', { name: 'City' })
    await expect(city).toHaveAttribute('aria-disabled', 'true')
    const hintID = city.getAttribute('aria-describedby') ?? ''
    await expect(canvasElement.ownerDocument.getElementById(hintID)).toHaveTextContent('Select a region first')

    await userEvent.click(canvas.getByRole('combobox', { name: 'Region' }))
    await userEvent.click(body.getByRole('option', { name: 'Coastal' }))
    await waitForPopoverToClose(canvasElement)
    await userEvent.click(canvas.getByRole('combobox', { name: 'City' }))
    await waitFor(() => expect(body.getAllByRole('option').length).toBeGreaterThan(0))
    for (const option of body.getAllByRole('option')) await expect(option).toHaveTextContent(/Coastal$/)
    await userEvent.keyboard('{Escape}')
    await waitForPopoverToClose(canvasElement)

    await userEvent.click(canvas.getByRole('combobox', { name: 'Region' }))
    await userEvent.click(body.getByRole('option', { name: 'Highlands' }))
    await waitForPopoverToClose(canvasElement)
    await userEvent.click(canvas.getByRole('combobox', { name: 'City' }))
    for (let sample = 0; sample < 12; sample++) {
      const texts = body.queryAllByRole('option').map((option) => option.textContent ?? '')
      await expect(texts.some((text) => text.endsWith('Coastal'))).toBe(false)
      await sleep(50)
    }
    await waitFor(() => expect(body.getAllByRole('option').length).toBeGreaterThan(0))
    await userEvent.keyboard('{Escape}')
    await waitForPopoverToClose(canvasElement)
  },
}

/** The server's message is shown with a retry that fetches again. */
export const ServerError: Story = {
  args: { failWith: () => 'Couldn’t load customers. Check your connection and try again.' },
  play: async ({ args, canvas, canvasElement, userEvent }) => {
    const body = portal(canvasElement)
    await userEvent.click(canvas.getByRole('combobox', { name: 'Customer' }))
    await waitFor(() =>
      expect(body.getByText('Couldn’t load customers. Check your connection and try again.')).toBeVisible(),
    )
    const before = fetchCalls(args.onFetch).length
    await userEvent.click(body.getByRole('button', { name: 'Try again' }))
    await waitFor(() => expect(fetchCalls(args.onFetch).length).toBeGreaterThan(before))
  },
}

/** On a slow network, skeletons show once; later searches keep the old rows visible while busy. */
export const SlowNetwork: Story = {
  args: { latencyMs: 800 },
  play: async ({ canvas, canvasElement, userEvent }) => {
    const body = portal(canvasElement)
    await userEvent.click(canvas.getByRole('combobox', { name: 'Customer' }))
    await waitFor(() => expect(body.getAllByTestId('combobox-skeleton')).toHaveLength(3))
    await waitFor(() => expect(body.getAllByRole('option')).toHaveLength(5), { timeout: 2000 })
    await userEvent.type(body.getByPlaceholderText('Search…'), 'a')
    await waitFor(() => expect(body.getByRole('listbox')).toHaveAttribute('aria-busy', 'true'), { timeout: 1000 })
    await expect(body.getAllByRole('option').length).toBeGreaterThan(0)
    await waitFor(() => expect(body.getByRole('listbox')).not.toHaveAttribute('aria-busy'), { timeout: 2000 })
  },
}

/** A slow response for an older term never replaces the results for a newer one. */
export const OutOfOrderResponses: Story = {
  args: { latencyMs: (term: string) => (term === 'n' ? 1200 : 100) },
  play: async ({ canvas, canvasElement, userEvent }) => {
    const body = portal(canvasElement)
    await userEvent.click(canvas.getByRole('combobox', { name: 'Customer' }))
    const search = body.getByPlaceholderText('Search…')
    await userEvent.type(search, 'n')
    await sleep(400)
    await userEvent.type(search, 'o')
    await sleep(1500)
    const options = body.getAllByRole('option')
    await expect(options.length).toBeGreaterThan(0)
    for (const option of options) await expect(normalizeSearchText(option.textContent ?? '')).toContain('no')
  },
}

/** Chips keep their labels across paging and searches that no longer return them. */
export const Multiple: Story = {
  args: { multiple: true },
  play: async ({ canvas, canvasElement, userEvent }) => {
    const body = portal(canvasElement)
    await userEvent.click(canvas.getByRole('combobox', { name: 'Customer' }))
    await userEvent.click(await body.findByRole('option', { name: /Northwind Traders/ }))
    await userEvent.click(body.getByRole('option', { name: /Nova Traders/ }))
    await userEvent.click(body.getByRole('button', { name: 'Load more (43 left)' }))
    await userEvent.click(await body.findByRole('option', { name: /Atlas Traders/ }))
    await userEvent.type(body.getByPlaceholderText('Search…'), 'zzz')
    await waitFor(() => expect(body.getByText('No results for “zzz”')).toBeInTheDocument())
    const removers = within(canvasElement).getAllByRole('button', { name: /^Remove /, hidden: true })
    await expect(removers.map((button) => button.getAttribute('aria-label'))).toEqual([
      'Remove Northwind Traders',
      'Remove Nova Traders',
      'Remove Atlas Traders',
    ])
    await userEvent.keyboard('{Escape}')
    await waitForPopoverToClose(canvasElement)
  },
}

/** Inside a dialog; check manually that a long, paged list scrolls by wheel and touch. */
export const InsideDialog: Story = {
  render: (args) => (
    <Dialog>
      <DialogTrigger asChild>
        <Button>Open dialog</Button>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>New order</DialogTitle>
          <DialogDescription>Pick the customer this order is for.</DialogDescription>
        </DialogHeader>
        <CustomerField {...args} />
      </DialogContent>
    </Dialog>
  ),
}

/** Mirrored for right-to-left layouts. */
export const RightToLeft: Story = {
  globals: { direction: 'rtl' },
}

/** Creates a missing customer in a nested dialog, then selects it and returns focus to the trigger. */
export const InlineCreate: Story = {
  render: (args) => <CreatableCustomerField {...args} />,
  play: async ({ canvas, canvasElement, userEvent }) => {
    const body = portal(canvasElement)
    const trigger = canvas.getByRole('combobox', { name: 'Customer' })
    await createFromSearch(body, userEvent, trigger, 'Zephyr Imports')
    const dialog = await body.findByRole('dialog', { name: 'New customer' })
    await expect(within(dialog).getByLabelText('Name')).toHaveValue('Zephyr Imports')
    await userEvent.click(within(dialog).getByRole('button', { name: 'Save' }))
    await waitFor(() => expect(trigger).toHaveTextContent('Zephyr Imports'))
    await waitFor(() => expect(trigger).toHaveFocus())
    await waitFor(() => expect(body.queryByRole('dialog')).toBeNull())
    await userEvent.click(trigger)
    await userEvent.type(body.getByPlaceholderText('Search…'), 'zephyr')
    await expect(await body.findByRole('option', { name: /Zephyr Imports/ })).toBeInTheDocument()
    await userEvent.keyboard('{Escape}')
    await waitForPopoverToClose(canvasElement)
  },
}

/** Cancelling inline create selects nothing and returns focus to the trigger. */
export const InlineCreateCancel: Story = {
  render: (args) => <CreatableCustomerField {...args} />,
  play: async ({ args, canvas, canvasElement, userEvent }) => {
    const body = portal(canvasElement)
    const trigger = canvas.getByRole('combobox', { name: 'Customer' })
    await createFromSearch(body, userEvent, trigger, 'Zephyr Imports')
    await userEvent.click(within(await body.findByRole('dialog', { name: 'New customer' })).getByRole('button', { name: 'Cancel' }))
    await expect(args.onSelect).not.toHaveBeenCalled()
    await waitFor(() => expect(trigger).toHaveFocus())
    await waitFor(() => expect(body.queryByRole('dialog')).toBeNull())
  },
}

/** Inside a draft workspace, inline create opens a child draft instead of a nested dialog. */
export const InlineCreateInDraft: Story = {
  render: () => <OrderDraftWorkspace />,
  play: async ({ canvasElement, userEvent }) => {
    const body = portal(canvasElement)
    const trigger = await body.findByRole('combobox', { name: 'Customer' })
    await createFromSearch(body, userEvent, trigger, 'Zephyr Imports')
    const bar = await body.findByRole('navigation', { name: 'Open drafts' })
    await expect(within(bar).getAllByRole('button')).toHaveLength(2)
    await waitForPopoverToClose(canvasElement)
    await waitFor(() => expect(body.getByLabelText('Name')).toHaveFocus())
    await userEvent.click(await body.findByRole('button', { name: 'Save' }))
    await expect(await body.findByRole('dialog', { name: 'New order' })).toBeInTheDocument()
    await waitFor(() => expect(body.getByRole('combobox', { name: 'Customer' })).toHaveTextContent('Zephyr Imports'))
  },
}

/** Order → new customer → new city: each create stacks a draft and flows its result back up. */
export const NestedCreateChain: Story = {
  render: () => <OrderDraftWorkspace />,
  play: async ({ canvasElement, userEvent }) => {
    const body = portal(canvasElement)
    await createFromSearch(body, userEvent, await body.findByRole('combobox', { name: 'Customer' }), 'Zephyr Imports')
    await userEvent.click(await body.findByRole('combobox', { name: 'Region' }))
    await userEvent.click(await body.findByRole('option', { name: 'Coastal' }))
    await waitForPopoverToClose(canvasElement)
    await createFromSearch(body, userEvent, body.getByRole('combobox', { name: 'City' }), 'Port Vale')
    const bar = await body.findByRole('navigation', { name: 'Open drafts' })
    await waitFor(() => expect(within(bar).getAllByRole('button')).toHaveLength(3))
    await userEvent.click(await body.findByRole('button', { name: 'Save' }))
    await waitFor(() => expect(body.getByRole('combobox', { name: 'City' })).toHaveTextContent('Port Vale'))
    await userEvent.click(body.getByRole('button', { name: 'Save' }))
    await expect(await body.findByRole('dialog', { name: 'New order' })).toBeInTheDocument()
    await waitFor(() => expect(body.getByRole('combobox', { name: 'Customer' })).toHaveTextContent('Zephyr Imports'))
  },
}

/** Closing the opener while its create child is open: saving the child selects nothing into the closed form. */
export const CreateAfterOpenerClosed: Story = {
  render: (args) => (
    <DraftWorkspace>
      <SeedDrafts
        drafts={[{ title: 'New order', render: (close) => <OpenerWithCustomerField onSelect={args.onSelect} onClose={close} /> }]}
      />
      <DraftHost bar="tabs" />
    </DraftWorkspace>
  ),
  play: async ({ args, canvasElement, userEvent }) => {
    const body = portal(canvasElement)
    await createFromSearch(body, userEvent, await body.findByRole('combobox', { name: 'Customer' }), 'Zephyr Imports')
    const bar = await body.findByRole('navigation', { name: 'Open drafts' })
    await waitForPopoverToClose(canvasElement)
    await userEvent.click(within(bar).getByRole('button', { name: 'Close “New order” without saving' }))
    await userEvent.click(await body.findByRole('button', { name: 'Save' }))
    await waitFor(() => expect(body.queryByRole('dialog')).toBeNull())
    await expect(args.onSelect).not.toHaveBeenCalled()
  },
}

/** A blocked field offers no create action. */
export const CreateHiddenWhenBlocked: Story = {
  render: (args) => <BlockedCreatableCity {...args} />,
  play: async ({ canvasElement }) => {
    await expect(portal(canvasElement).queryByRole('button', { name: /Create|New city/ })).toBeNull()
  },
}

/** A create label alone shows nothing: inline create needs a dialog renderer. */
export const NoCreateWithoutRenderer: Story = {
  render: (args) => <CreatableCustomerField {...args} withRenderer={false} />,
  play: async ({ canvas, canvasElement, userEvent }) => {
    const body = portal(canvasElement)
    await userEvent.click(canvas.getByRole('combobox', { name: 'Customer' }))
    await body.findAllByRole('option')
    await expect(body.queryByRole('button', { name: /Create|New customer/ })).toBeNull()
    await userEvent.keyboard('{Escape}')
    await waitForPopoverToClose(canvasElement)
  },
}

function fetchCalls(spy: (input: ComboboxFetchInput) => void): ComboboxFetchInput[] {
  return (spy as unknown as { mock: { calls: [ComboboxFetchInput][] } }).mock.calls.map(([input]) => input)
}
