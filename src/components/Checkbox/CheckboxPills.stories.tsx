import type { Meta, StoryObj } from '@storybook/react-vite'
import { useState } from 'react'
import { expect, fn } from 'storybook/test'

import { CheckboxPills, type CheckboxPillsProps } from './CheckboxPills'

const DAYS = [
  { value: 'mon', label: 'Monday' },
  { value: 'tue', label: 'Tuesday' },
  { value: 'wed', label: 'Wednesday' },
  { value: 'thu', label: 'Thursday' },
  { value: 'fri', label: 'Friday' },
]

function ControlledPills(args: CheckboxPillsProps) {
  const [value, setValue] = useState(args.value)
  return (
    <CheckboxPills
      {...args}
      value={value}
      onChange={(next) => {
        setValue(next)
        args.onChange(next)
      }}
    />
  )
}

const meta = {
  title: 'Components/CheckboxPills',
  component: CheckboxPills,
  parameters: {
    docs: {
      description: {
        component: [
          'A short "pick any" list, laid out as pills that wrap. Each pill keeps a real checkbox, so it never looks like a single choice. A picked pill gets a blue edge and a faint blue fill. Best for two to eight short options; beyond that, use a multi-select combobox.',
          '**State.** Controlled: the caller owns `value`. The next selection always comes back in option order, and saved values that are no longer offered are kept instead of silently lost.',
          '**Optimization.** The picked look reads the checkbox state in CSS (`has-data-[state=checked]`), so it works inside and outside a `<form>` and needs no extra state.',
        ].join('\n\n'),
      },
    },
  },
  tags: ['autodocs'],
  render: (args) => <ControlledPills {...args} />,
  args: { label: 'Delivery days', options: DAYS, value: ['wed'], onChange: fn() },
} satisfies Meta<typeof CheckboxPills>

export default meta
type Story = StoryObj<typeof meta>

/** Picked pills are tinted, and the selection keeps option order whatever the press order. */
export const Default: Story = {
  play: async ({ args, canvas, userEvent }) => {
    const pill = canvas.getByText('Monday').closest('label') as HTMLElement
    const before = getComputedStyle(pill).borderColor
    await userEvent.click(pill)
    await expect(args.onChange).toHaveBeenLastCalledWith(['mon', 'wed'])
    await expect(canvas.getByRole('checkbox', { name: 'Monday' })).toBeChecked()
    await new Promise((resolve) => setTimeout(resolve, 250))
    await expect(getComputedStyle(pill).borderColor).not.toBe(before)
  },
}

/** The group's name on the same line, for toolbars and dense forms. */
export const Inline: Story = { args: { isInline: true } }

/** Placeholder pills while options load. */
export const Loading: Story = {
  args: { isLoading: true },
  play: async ({ canvas }) => {
    await expect(canvas.queryByRole('checkbox')).toBeNull()
    await expect(canvas.getByRole('group', { name: 'Delivery days' })).toHaveAttribute('aria-busy', 'true')
  },
}

/** Nothing to choose from. */
export const Empty: Story = { args: { options: [], labels: { empty: 'No delivery days set up yet' } } }

/** A specific error for the whole group. */
export const WithError: Story = {
  args: { value: [], error: 'Pick at least one delivery day.' },
  play: async ({ canvas }) => {
    await expect(canvas.getByRole('group')).toHaveAccessibleDescription('Pick at least one delivery day.')
  },
}

/** One option is unavailable. */
export const WithDisabledOption: Story = {
  args: { options: DAYS.map((day) => ({ ...day, disabled: day.value === 'fri' })) },
}

/** The dark theme. */
export const Dark: Story = { globals: { theme: 'dark' } }

/** Mirrored for right-to-left layouts. */
export const RightToLeft: Story = { globals: { direction: 'rtl' } }
