import type { Meta, StoryObj } from '@storybook/react-vite'
import { Plus } from 'lucide-react'
import { createRef } from 'react'
import { expect } from 'storybook/test'

import { Button } from '@/components/ui/button'

import { SectionHeading } from './SectionHeading'

const meta = {
  title: 'Components/SectionHeading',
  component: SectionHeading,
  parameters: {
    docs: {
      description: {
        component: [
          'The heading of one section on a record page: the title, an optional count, and one control at the end. Linked records, history, and the facts column all use it, so sections line up however they are combined.',
          '**State.** It has none. Pass `headingRef` when focus should come here, such as after removing the row that had it; only then can the heading take focus.',
          '**Optimization.** It renders plain markup and measures nothing. A long title wraps, and the control moves under it when there is no room.',
        ].join('\n\n'),
      },
    },
  },
  tags: ['autodocs'],
  argTypes: { level: { control: 'select', options: [2, 3] }, action: { control: false }, headingRef: { control: false } },
  args: { title: 'Warehouses' },
} satisfies Meta<typeof SectionHeading>

export default meta
type Story = StoryObj<typeof meta>

/** A title on its own. */
export const Default: Story = {}

/** The count and the section's one control. */
export const CountAndAction: Story = {
  args: {
    count: 3,
    action: (
      <Button type="button" variant="outline">
        <Plus aria-hidden />
        Add warehouse
      </Button>
    ),
  },
  play: async ({ canvas }) => {
    await expect(canvas.getByRole('heading', { level: 2, name: 'Warehouses 3' })).toBeVisible()
  },
}

/** With a ref, the heading can take focus from code but is not a tab stop. */
export const TakesFocus: Story = {
  render: (args) => {
    const headingRef = createRef<HTMLHeadingElement>()
    return (
      <div className="grid gap-4">
        <SectionHeading {...args} headingRef={headingRef} />
        <Button type="button" variant="outline" className="justify-self-start" onClick={() => headingRef.current?.focus()}>
          Move focus to the heading
        </Button>
      </div>
    )
  },
  play: async ({ canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole('button', { name: 'Move focus to the heading' }))
    await expect(canvas.getByRole('heading', { name: 'Warehouses' })).toHaveFocus()
  },
}

/** A long title wraps and the control moves below it. */
export const Narrow: Story = {
  ...CountAndAction,
  args: { ...CountAndAction.args, title: 'Warehouses that can ship this product on the same day' },
  decorators: [(Story) => <div className="w-64">{Story()}</div>],
  play: async ({ canvas }) => {
    await expect(canvas.getByRole('button', { name: 'Add warehouse' })).toBeVisible()
  },
}

/** Mirrored for right-to-left layouts. */
export const RightToLeft: Story = { ...CountAndAction, globals: { direction: 'rtl' } }
