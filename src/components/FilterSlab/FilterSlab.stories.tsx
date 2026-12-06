import { useState } from 'react'
import type { Meta, StoryObj } from '@storybook/react-vite'
import { expect, fn, waitFor, within } from 'storybook/test'

import type { ComboboxOption, ComboboxSource } from '@/components/Combobox/comboboxTypes'
import { createFakeSource } from '@/storyKit/fakeSource'
import { cityToOption, withOrderEntry } from '@/storyKit/orderEntry'
import { type City, makeCities, REGIONS, WAREHOUSES } from '@/storyKit/orderEntryData'
import { portal } from '@/storyKit/portal'
import { withQueryClient } from '@/storyKit/withQueryClient'

import { defineLocalFilter, defineRemoteFilter } from './filterDefinition'
import { FilterSlab, type FilterSlabProps } from './FilterSlab'

type OrderFilters = { region?: string; city?: string; warehouse?: string; status?: string }

const STATUSES: ComboboxOption[] = [
  { value: 'open', label: 'Open' },
  { value: 'on-hold', label: 'On hold' },
  { value: 'delivered', label: 'Delivered' },
]

const CITIES = makeCities()
const citySources = new Map<string, ComboboxSource<City>>()
const citySource = (regionID?: string) => {
  const scope = regionID ?? ''
  const cached = citySources.get(scope)
  if (cached != null) return cached
  const source = createFakeSource({
    key: ['filter-cities', scope],
    items: () => CITIES.filter((city) => city.regionID === regionID),
    toOption: cityToOption,
    searchText: (city) => city.name,
    enabled: Boolean(regionID),
    blockedBy: 'a region',
    latencyMs: 50,
  })
  citySources.set(scope, source)
  return source
}

const staticOptions = (options: ComboboxOption[]) => () => ({ options, isLoading: false })

const ORDER_FILTERS = [
  defineLocalFilter<OrderFilters>({ key: 'region', label: 'Region', useOptions: staticOptions(REGIONS), clears: ['city'] }),
  defineRemoteFilter<OrderFilters, City>({ key: 'city', label: 'City', source: (values) => citySource(values.region) }),
  defineLocalFilter<OrderFilters>({ key: 'warehouse', label: 'Warehouse', useOptions: staticOptions(WAREHOUSES) }),
  defineLocalFilter<OrderFilters>({ key: 'status', label: 'Status', useOptions: staticOptions(STATUSES) }),
]

function UrlBackedFilterSlab(args: FilterSlabProps<OrderFilters>) {
  const [values, setValues] = useState(args.values)
  return (
    <FilterSlab
      {...args}
      values={values}
      onChange={(patch) => {
        args.onChange(patch)
        setValues((current) => ({ ...current, ...patch }))
      }}
    />
  )
}

const meta = {
  title: 'Components/FilterSlab',
  component: FilterSlab,
  decorators: [withOrderEntry, withQueryClient],
  parameters: {
    layout: 'centered',
    docs: {
      description: {
        component: [
          'A compact filter control for data-heavy list screens: one bordered slab with a count badge and an inline "clear all", opening a popover of local and server-backed filter fields. Filters are declared as data, including which filters a change clears — and clearing cascades, so changing a region resets its city and anything that depends on the city.',
          '**State.** Values live with the caller (typically the URL); open state is local; definitions are static module data; the active count is derived.',
          '**Optimization.** One patch per change, cascades computed from the definitions, and remote fields reuse the combobox query cache. Define filters at module scope so their sources stay stable.',
        ].join('\n\n'),
      },
    },
  },
  tags: ['autodocs'],
  render: (args) => <UrlBackedFilterSlab {...args} />,
  args: { definitions: ORDER_FILTERS, values: {}, onChange: fn() },
} satisfies Meta<typeof FilterSlab<OrderFilters>>

export default meta
type Story = StoryObj<typeof meta>

/** Picking a region unlocks its cities; changing the region clears the city. */
export const Default: Story = {
  play: async ({ canvas, canvasElement, userEvent }) => {
    const body = portal(canvasElement)
    const pick = async (field: string, option: RegExp | string) => {
      await userEvent.click(body.getByRole('combobox', { name: field }))
      await userEvent.click(await body.findByRole('option', { name: option }))
      await waitFor(() => expect(canvasElement.ownerDocument.querySelector('[cmdk-list]')).toBeNull())
    }
    await userEvent.click(canvas.getByRole('button', { name: /^Filters/ }))
    const panel = await body.findByRole('dialog', { name: 'Filters' })
    await expect(within(panel).getByRole('combobox', { name: 'City' })).toHaveAttribute('aria-disabled', 'true')
    await pick('Region', 'Coastal')
    await waitFor(() => expect(body.getByRole('combobox', { name: 'City' })).not.toHaveAttribute('aria-disabled'))
    await pick('City', /Coastal Bay/)
    await waitFor(() => expect(canvas.getByTestId('filter-count')).toHaveTextContent('2'))
    await pick('Region', 'Highlands')
    await expect(body.getByRole('combobox', { name: 'City' })).toHaveTextContent('All')
    await expect(canvas.getByTestId('filter-count')).toHaveTextContent('1')
  },
}

/** One click clears every filter. */
export const ClearAll: Story = {
  args: { values: { region: 'region-coastal', warehouse: 'wh-north' } },
  play: async ({ args, canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole('button', { name: 'Clear all filters' }))
    await expect(canvas.queryByTestId('filter-count')).toBeNull()
    await expect(args.onChange).toHaveBeenLastCalledWith({
      region: undefined,
      city: undefined,
      warehouse: undefined,
      status: undefined,
    })
  },
}

/** A value set without its parent (say, from a shared link) can still be cleared while the field is blocked. */
export const LockedActiveValue: Story = {
  args: { values: { city: 'region-coastal-city-1' } },
  play: async ({ args, canvas, canvasElement, userEvent }) => {
    const body = portal(canvasElement)
    await userEvent.click(canvas.getByRole('button', { name: /^Filters/ }))
    await expect(await body.findByRole('combobox', { name: 'City' })).toHaveTextContent('Selection unavailable')
    await userEvent.click(body.getByRole('button', { name: 'Clear City' }))
    await expect(args.onChange).toHaveBeenLastCalledWith({ city: undefined })
  },
}

/** Mirrored for right-to-left layouts. */
export const RightToLeft: Story = {
  args: { values: { region: 'region-coastal' } },
  globals: { direction: 'rtl' },
}
