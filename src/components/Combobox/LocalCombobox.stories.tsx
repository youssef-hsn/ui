import { useState } from 'react'
import type { Meta, StoryObj } from '@storybook/react-vite'
import { expect, fn, waitFor } from 'storybook/test'

import { WAREHOUSES } from '@/storyKit/orderEntryData'
import { portal, waitForPopoverToClose } from '@/storyKit/portal'

import type { ComboboxOption } from './comboboxTypes'
import { LocalCombobox, type LocalComboboxProps } from './LocalCombobox'

const ARABIC_OPTIONS: ComboboxOption[] = ['الأمل', 'إشراق', 'آفاق', 'النور', 'هدى'].map((label, index) => ({
  value: `school-${index + 1}`,
  label,
}))

const BINS: ComboboxOption[] = Array.from({ length: 180 }, (_, index) => ({
  value: `bin-${index + 1}`,
  label: `Bin ${index + 1}`,
}))

function ControlledLocalCombobox(args: LocalComboboxProps) {
  const [value, setValue] = useState(args.value)
  const [values, setValues] = useState(args.values ?? [])

  const handleSelect: LocalComboboxProps['onSelect'] = (option) => {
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
      <LocalCombobox {...args} id="warehouse" value={value} values={values} onSelect={handleSelect} />
    </div>
  )
}

const meta = {
  title: 'Components/LocalCombobox',
  component: LocalCombobox,
  parameters: {
    layout: 'centered',
    docs: {
      description: {
        component: [
          'A combobox for bounded enumerations that never grow — statuses, warehouses, regions — up to roughly 200 options. Search ignores case, Latin accents, Arabic diacritics, tatweel, and alef/ya/ta-marbuta forms, requires every typed word, and ranks label-prefix matches first. For anything that grows with your data, use `RemoteCombobox`.',
          '**State.** It owns the search term and resets it when the popover closes or after a single pick. Selection stays with the caller; the selected label and chips are derived from `options`.',
          '**Optimization.** Options are normalized into a search index once per `options` change (`useMemo`), so each keystroke only does substring checks over prebuilt strings. Pass a stable `options` array to keep the index warm.',
        ].join('\n\n'),
      },
    },
  },
  tags: ['autodocs'],
  render: (args) => <ControlledLocalCombobox {...args} />,
  args: { options: WAREHOUSES, onSelect: fn() },
  argTypes: {
    multiple: { control: 'boolean' },
    disabled: { control: 'boolean' },
    blockedHint: { control: 'text' },
    placeholder: { control: 'text' },
  },
} satisfies Meta<typeof LocalCombobox>

export default meta
type Story = StoryObj<typeof meta>

/** A bounded list with codes and descriptions. */
export const Default: Story = {}

/** Accent-insensitive search with label-prefix matches ranked first. */
export const Search: Story = {
  play: async ({ canvas, canvasElement, userEvent }) => {
    const body = portal(canvasElement)
    await userEvent.click(canvas.getByRole('combobox', { name: 'Warehouse' }))
    await userEvent.type(body.getByPlaceholderText('Search…'), 'nórth')
    await waitFor(() =>
      expect(body.getAllByRole('option').map((option) => option.textContent)).toEqual([
        expect.stringContaining('North depot'),
        expect.stringContaining('Northgate'),
        expect.stringContaining('Port depot'),
      ]),
    )
  },
}

/** Arabic search ignores hamza and alef forms. */
export const ArabicSearch: Story = {
  args: { options: ARABIC_OPTIONS },
  play: async ({ canvas, canvasElement, userEvent }) => {
    const body = portal(canvasElement)
    await userEvent.click(canvas.getByRole('combobox', { name: 'Warehouse' }))
    await userEvent.type(body.getByPlaceholderText('Search…'), 'امل')
    await waitFor(() => expect(body.getAllByRole('option').map((option) => option.textContent)).toEqual(['الأمل']))
  },
}

/** Multiple selection with chips derived from the options. */
export const Multiple: Story = {
  args: { multiple: true },
  play: async ({ canvas, canvasElement, userEvent }) => {
    const body = portal(canvasElement)
    await userEvent.click(canvas.getByRole('combobox', { name: 'Warehouse' }))
    await userEvent.click(body.getByRole('option', { name: /North depot/ }))
    await userEvent.click(body.getByRole('option', { name: /South yard/ }))
    await userEvent.keyboard('{Escape}')
    await waitForPopoverToClose(canvasElement)
    await expect(canvas.getAllByRole('button', { name: /^Remove / })).toHaveLength(2)
    await userEvent.click(canvas.getByRole('button', { name: 'Remove South yard' }))
    await expect(canvas.getAllByRole('button', { name: /^Remove / })).toHaveLength(1)
  },
}

/** An "all" row for filters, where no selection means every value. */
export const AllOption: Story = {
  args: { allOption: { label: 'All warehouses' } },
}

/** A long but bounded list stays fast because the index is built once. */
export const ManyOptions: Story = {
  args: { options: BINS },
  play: async ({ canvas, canvasElement, userEvent }) => {
    const body = portal(canvasElement)
    await userEvent.click(canvas.getByRole('combobox', { name: 'Warehouse' }))
    await userEvent.type(body.getByPlaceholderText('Search…'), 'bin 17')
    await waitFor(() => expect(body.getAllByRole('option')).toHaveLength(12))
    const labels = body.getAllByRole('option').map((option) => option.textContent)
    await expect(labels[0]).toBe('Bin 17')
    await expect(labels.at(-1)).toBe('Bin 117')
  },
}

/** Mirrored for right-to-left layouts. */
export const RightToLeft: Story = {
  globals: { direction: 'rtl' },
}
