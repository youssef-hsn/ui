import type { Meta, StoryObj } from '@storybook/react-vite'
import { expect, fn, waitFor } from 'storybook/test'

import { StatusChip } from './StatusChip'

const TONES = ['neutral', 'accent', 'success', 'warning', 'danger'] as const
const TONE_LABELS = { neutral: 'Draft', accent: 'Active', success: 'Delivered', warning: 'On hold', danger: 'Cancelled' }

const AllTones = () => (
  <div className="flex flex-wrap gap-2">
    {TONES.map((tone) => (
      <StatusChip key={tone} label={TONE_LABELS[tone]} tone={tone} />
    ))}
    {TONES.map((tone) => (
      <StatusChip key={`${tone}-action`} label={TONE_LABELS[tone]} tone={tone} onAction={() => {}} />
    ))}
  </div>
)

const meta = {
  title: 'Components/StatusChip',
  component: StatusChip,
  parameters: {
    layout: 'centered',
    docs: {
      description: {
        component: [
          'A status pill that can double as its own change action: give it `onAction` and hovering or focusing swaps the label for "Change" in place, so a table row needs no separate edit button. Screen readers hear both the status and the action.',
          '**State.** None — the caller owns the status and what changing it means.',
          '**Optimization.** The swap is CSS only: both labels share one grid cell, so the chip is always as wide as the longer one and nothing is measured or shifts.',
        ].join('\n\n'),
      },
    },
  },
  tags: ['autodocs'],
  args: { label: 'Active', tone: 'accent' },
  argTypes: { tone: { control: 'select', options: TONES } },
} satisfies Meta<typeof StatusChip>

export default meta
type Story = StoryObj<typeof meta>

/** A plain status with no action. */
export const Static: Story = {
  play: async ({ canvas }) => {
    await expect(canvas.queryByRole('button')).toBeNull()
    await expect(canvas.getByText('Active')).toBeInTheDocument()
  },
}

/** Hover or focus reveals "Change" in place, without changing the chip's width. */
export const Actionable: Story = {
  args: { onAction: fn() },
  play: async ({ args, canvas, userEvent }) => {
    const chip = canvas.getByRole('button', { name: 'Active, Change' })
    const before = chip.getBoundingClientRect().width
    await expect(canvas.getByText('Change')).not.toBeVisible()
    chip.focus()
    await waitFor(() => expect(canvas.getByText('Change')).toBeVisible())
    await expect(Math.abs(chip.getBoundingClientRect().width - before)).toBeLessThanOrEqual(0.5)
    await userEvent.click(chip)
    await expect(args.onAction).toHaveBeenCalledOnce()
  },
}

/** Every tone, static and actionable; the a11y contrast gate checks each. */
export const Tones: Story = {
  render: () => <AllTones />,
}

/** Every tone in the dark theme. */
export const TonesDark: Story = {
  render: () => <AllTones />,
  globals: { theme: 'dark' },
}

/** Mirrored for right-to-left layouts. */
export const RightToLeft: Story = {
  args: { onAction: fn() },
  globals: { direction: 'rtl' },
}
