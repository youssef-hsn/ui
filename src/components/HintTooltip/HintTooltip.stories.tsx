import type { Meta, StoryObj } from '@storybook/react-vite'
import { useState } from 'react'
import { expect, waitFor } from 'storybook/test'

import { Button } from '@/components/ui/button'
import { portal } from '@/storyKit/portal'

import { HintTooltip } from './HintTooltip'

const meta = {
  title: 'Components/HintTooltip',
  component: HintTooltip,
  parameters: {
    layout: 'centered',
    docs: {
      description: {
        component: [
          'The tooltip for controls whose explanation changes. It fixes two problems with a plain tooltip: adding or removing one around a button remounts the button and drops keyboard focus, and a tooltip never opens on touch. `RowActions`, `StatusChip`, and `Steps` use it.',
          'For a control that is unavailable, set `aria-disabled` instead of `disabled`, so it can still take focus, and set `opensOnPress`, so a tap shows the reason. Do not hide anything people need to finish a task in a tooltip.',
          '**State.** Owns whether it is open. The caller owns the hint.',
          '**Optimization.** The content mounts only while open.',
        ].join('\n\n'),
      },
    },
  },
  tags: ['autodocs'],
  args: { hint: 'Shipped orders cannot be edited', children: <Button variant="outline">Edit</Button> },
  argTypes: { children: { control: false } },
} satisfies Meta<typeof HintTooltip>

export default meta
type Story = StoryObj<typeof meta>

/** Opens on hover and focus. */
export const Default: Story = {
  play: async ({ canvas, canvasElement }) => {
    canvas.getByRole('button').focus()
    await waitFor(() => expect(portal(canvasElement).getByRole('tooltip')).toHaveTextContent('Shipped orders cannot be edited'))
  },
}

/** An unavailable control explains itself on press too, which is the only way on touch. */
export const OpensOnPress: Story = {
  args: {
    opensOnPress: true,
    children: (
      <Button variant="outline" aria-disabled className="aria-disabled:cursor-not-allowed aria-disabled:opacity-50">
        Edit
      </Button>
    ),
  },
  play: async ({ canvas, canvasElement }) => {
    canvas.getByRole('button').click()
    await waitFor(() => expect(portal(canvasElement).getByRole('tooltip')).toBeInTheDocument())
  },
}

function ChangingHint() {
  const [hint, setHint] = useState<string>()
  return (
    <HintTooltip hint={hint}>
      <Button variant="outline" onClick={() => setHint('Archived just now')}>
        Archive
      </Button>
    </HintTooltip>
  )
}

/** The hint appears after a press, and the button keeps focus. */
export const HintAppears: Story = {
  render: () => <ChangingHint />,
  play: async ({ canvas, userEvent }) => {
    canvas.getByRole('button').focus()
    await userEvent.keyboard('{Enter}')
    await expect(canvas.getByRole('button')).toHaveFocus()
  },
}
