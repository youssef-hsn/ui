import { LayoutGrid, SquareKanban, Table2 } from 'lucide-react'
import { useState } from 'react'
import type { Meta, StoryObj } from '@storybook/react-vite'
import { expect, fn } from 'storybook/test'

import { type ViewOption, ViewSwitcher, type ViewSwitcherProps } from './ViewSwitcher'

type View = 'cards' | 'table' | 'board'

const VIEWS: readonly ViewOption<View>[] = [
  { value: 'cards', label: 'Cards', icon: LayoutGrid },
  { value: 'table', label: 'Table', icon: Table2 },
  { value: 'board', label: 'Board', icon: SquareKanban },
]

const sleep = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms))

function ControlledViewSwitcher(args: ViewSwitcherProps<View>) {
  const [value, setValue] = useState(args.value)
  return (
    <ViewSwitcher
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
  title: 'Components/ViewSwitcher',
  component: ViewSwitcher<View>,
  parameters: {
    layout: 'centered',
    docs: {
      description: {
        component: [
          'A segmented toggle between views of the same data — cards, table, board. Icons only at rest; an option’s label slides open on hover or keyboard focus, or stays open with `showLabels`. Built on native radios, so arrow keys, form semantics, and right-to-left order come for free. Renders nothing with fewer than two options.',
          '**State.** Controlled: the caller owns the value (often a URL param).',
          '**Optimization.** The label reveal animates `grid-template-columns` from `0fr` to `1fr`, so the width transitions with no JavaScript measurement.',
        ].join('\n\n'),
      },
    },
  },
  tags: ['autodocs'],
  render: (args) => <ControlledViewSwitcher {...args} />,
  args: { label: 'View', value: 'cards', options: VIEWS, onChange: fn() },
  argTypes: { showLabels: { control: 'boolean' } },
} satisfies Meta<typeof ViewSwitcher<View>>

export default meta
type Story = StoryObj<typeof meta>

/** Icons at rest; hovering or keyboard-focusing an option reveals its label. */
export const IconsOnly: Story = {
  play: async ({ canvas }) => {
    const text = canvas.getByText('Table').parentElement as HTMLElement
    await expect(text.getBoundingClientRect().width).toBeLessThan(1)
    canvas.getByRole('radio', { name: 'Table' }).focus()
    await sleep(250)
    await expect(text.getBoundingClientRect().width).toBeGreaterThan(20)
  },
}

/** Labels pinned open. */
export const WithLabels: Story = {
  args: { showLabels: true },
  play: async ({ canvas }) => {
    for (const label of ['Cards', 'Table', 'Board']) {
      const visibleText = canvas.getByText(label).parentElement as HTMLElement
      await expect(visibleText.getBoundingClientRect().width).toBeGreaterThan(20)
    }
  },
}

/** Arrow keys move between views, like any radio group. */
export const KeyboardSelection: Story = {
  play: async ({ args, canvas, userEvent }) => {
    canvas.getByRole('radio', { name: 'Cards' }).focus()
    await userEvent.keyboard('{ArrowRight}')
    await expect(args.onChange).toHaveBeenCalledWith('table')
  },
}

/** With a single view there is nothing to switch, so nothing renders. */
export const SingleOption: Story = {
  args: { options: VIEWS.slice(0, 1) },
  play: async ({ canvas }) => {
    await expect(canvas.queryByRole('group')).toBeNull()
  },
}

/** Mirrored for right-to-left layouts. */
export const RightToLeft: Story = {
  globals: { direction: 'rtl' },
}
