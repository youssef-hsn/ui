import type { Meta, StoryObj } from '@storybook/react-vite'
import { useState } from 'react'
import { expect, fn } from 'storybook/test'

import { CheckboxField, type CheckboxFieldProps } from './CheckboxField'

function ControlledField(args: CheckboxFieldProps) {
  const [checked, setChecked] = useState(args.checked)
  return (
    <CheckboxField
      {...args}
      checked={checked}
      onCheckedChange={(next) => {
        setChecked(next)
        args.onCheckedChange(next)
      }}
    />
  )
}

const meta = {
  title: 'Components/CheckboxField',
  component: CheckboxField,
  parameters: {
    layout: 'centered',
    docs: {
      description: {
        component: [
          'One yes/no choice in a form. A small box with a soft corner, blue with a white check when ticked. The whole label is the target, and the row is 36 px tall. Hints sit under the label in muted text; errors follow in red and are announced.',
          '**State.** Controlled: the caller owns `checked`. It never reports `indeterminate`; pressing a mixed box ticks it.',
          '**Optimization.** Nothing is measured and nothing is animated in JavaScript. The hint and error reach screen readers through `aria-describedby` only when they exist.',
        ].join('\n\n'),
      },
    },
  },
  tags: ['autodocs'],
  render: (args) => <ControlledField {...args} />,
  args: { label: 'Send the customer an email', checked: false, onCheckedChange: fn() },
  argTypes: { checked: { control: 'select', options: [true, false, 'indeterminate'] } },
} satisfies Meta<typeof CheckboxField>

export default meta
type Story = StoryObj<typeof meta>

/** Pressing the label toggles the box. */
export const Default: Story = {
  play: async ({ args, canvas, userEvent }) => {
    const box = canvas.getByRole('checkbox', { name: 'Send the customer an email' })
    await userEvent.click(canvas.getByText('Send the customer an email'))
    await expect(box).toBeChecked()
    await expect(args.onCheckedChange).toHaveBeenLastCalledWith(true)
    box.focus()
    await userEvent.keyboard(' ')
    await expect(box).not.toBeChecked()
    await expect(args.onCheckedChange).toHaveBeenCalledTimes(2)
  },
}

/** Ticked. */
export const Checked: Story = { args: { checked: true } }

/** A hint for a choice whose effect is not obvious. */
export const WithDescription: Story = {
  args: { label: 'Primary contact', description: 'Receives delivery updates for every order.' },
  play: async ({ canvas }) => {
    await expect(canvas.getByRole('checkbox')).toHaveAccessibleDescription('Receives delivery updates for every order.')
  },
}

/** An error says what to do and is read with the box. */
export const WithError: Story = {
  args: { label: 'I checked the quantities', error: 'Check the quantities before you send this order.' },
  play: async ({ canvas }) => {
    const box = canvas.getByRole('checkbox')
    await expect(box).toBeInvalid()
    await expect(box).toHaveAccessibleDescription('Check the quantities before you send this order.')
  },
}

/** Cannot be changed, ticked or not. */
export const Disabled: Story = {
  render: () => (
    <div>
      <CheckboxField label="Track stock" checked disabled onCheckedChange={() => {}} />
      <CheckboxField label="Allow backorders" checked={false} disabled onCheckedChange={() => {}} />
    </div>
  ),
}

const WAREHOUSES = ['North depot', 'South yard', 'East dock']

function SelectAllWarehouses() {
  const [selected, setSelected] = useState(['North depot'])
  const isAll = selected.length === WAREHOUSES.length
  return (
    <div role="group" aria-label="Warehouses">
      <CheckboxField
        label="All warehouses"
        checked={isAll || (selected.length > 0 && 'indeterminate')}
        onCheckedChange={(checked) => setSelected(checked ? WAREHOUSES : [])}
      />
      <div className="ps-6.5">
        {WAREHOUSES.map((name) => (
          <CheckboxField
            key={name}
            label={name}
            checked={selected.includes(name)}
            onCheckedChange={(checked) => setSelected(checked ? [...selected, name] : selected.filter((item) => item !== name))}
          />
        ))}
      </div>
    </div>
  )
}

/** The dash means "some of them". Pressing it selects everything. */
export const SelectAll: Story = {
  render: () => <SelectAllWarehouses />,
  play: async ({ canvas, userEvent }) => {
    const all = canvas.getByRole('checkbox', { name: 'All warehouses' })
    await expect(all).toBePartiallyChecked()
    await userEvent.click(all)
    await expect(canvas.getAllByRole('checkbox', { checked: true })).toHaveLength(4)
    await userEvent.click(canvas.getByText('South yard'))
    await expect(all).toBePartiallyChecked()
  },
}

/** The mixed box is as blue as a ticked one in the dark theme. */
export const SelectAllDark: Story = {
  render: () => <SelectAllWarehouses />,
  globals: { theme: 'dark' },
  play: async ({ canvas }) => {
    const mixed = getComputedStyle(canvas.getByRole('checkbox', { name: 'All warehouses' })).backgroundColor
    const ticked = getComputedStyle(canvas.getByRole('checkbox', { name: 'North depot' })).backgroundColor
    await expect(mixed).toBe(ticked)
  },
}

/** The dark theme. */
export const Dark: Story = {
  args: { checked: true, description: 'Receives delivery updates for every order.' },
  globals: { theme: 'dark' },
}

/** Mirrored for right-to-left layouts. */
export const RightToLeft: Story = {
  args: { checked: true, description: 'Receives delivery updates for every order.' },
  globals: { direction: 'rtl' },
}
