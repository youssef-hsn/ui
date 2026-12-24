import type { Meta, StoryObj } from '@storybook/react-vite'
import { useState } from 'react'
import { expect, fn } from 'storybook/test'

import { Input } from '@/components/ui/input'

import { CheckboxToggle, type CheckboxToggleProps } from './CheckboxToggle'

function ControlledToggle(args: CheckboxToggleProps) {
  const [checked, setChecked] = useState(args.checked)
  return (
    <CheckboxToggle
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
  title: 'Components/CheckboxToggle',
  component: CheckboxToggle,
  parameters: {
    layout: 'centered',
    docs: {
      description: {
        component: [
          'A yes/no filter for a toolbar. The checkbox sits in a box the height of an input, so it lines up with the search and selects beside it, and the whole box is the target.',
          '**State.** Controlled: the caller owns `checked`, often a URL param.',
          '**Optimization.** The tint reads the checkbox state in CSS, so it works outside a `<form>`.',
        ].join('\n\n'),
      },
    },
  },
  tags: ['autodocs'],
  render: (args) => <ControlledToggle {...args} />,
  args: { label: 'Only my orders', checked: false, onCheckedChange: fn() },
} satisfies Meta<typeof CheckboxToggle>

export default meta
type Story = StoryObj<typeof meta>

/** Off until pressed anywhere on the box. */
export const Default: Story = {
  play: async ({ args, canvas, userEvent }) => {
    await userEvent.click(canvas.getByText('Only my orders'))
    await expect(canvas.getByRole('checkbox', { name: 'Only my orders' })).toBeChecked()
    await expect(args.onCheckedChange).toHaveBeenCalledWith(true)
  },
}

/** On. */
export const Checked: Story = { args: { checked: true } }

/** Cannot be changed. */
export const Disabled: Story = { args: { disabled: true } }

/** The same height as the search beside it. */
export const InToolbar: Story = {
  args: { checked: true },
  render: (args) => (
    <div className="flex flex-wrap gap-2">
      <Input aria-label="Search orders" placeholder="Search orders" className="w-56" />
      <ControlledToggle {...args} />
    </div>
  ),
  play: async ({ canvas }) => {
    const box = canvas.getByText('Only my orders').closest('label') as HTMLElement
    await expect(box.offsetHeight).toBe(canvas.getByRole('textbox').offsetHeight)
  },
}

/** Mirrored for right-to-left layouts. */
export const RightToLeft: Story = { args: { checked: true }, globals: { direction: 'rtl' } }
