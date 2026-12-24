import type { Meta, StoryObj } from '@storybook/react-vite'
import { Check, X } from 'lucide-react'
import { useState } from 'react'
import { expect, fn, waitFor } from 'storybook/test'

import { portal } from '@/storyKit/portal'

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
          'Set `actionTone` to the status the press leads to, so the chip previews the result: an active customer turns grey over "Deactivate". Add `opensDialog` when the change needs more input, `hint` to explain it, and `disabled` with a `hint` when it is not allowed. On touch screens, where nothing hovers, a small icon shows that the chip can be pressed. With `isPressed`, the chip is an on/off filter instead.',
          '**State.** None — the caller owns the status and what changing it means.',
          '**Optimization.** The swap is CSS only: the status and the action are two full chips in one grid cell, so the chip is always as wide as the longer one and nothing is measured or shifts. The press area extends past the 28 px chip to 36 px.',
        ].join('\n\n'),
      },
    },
  },
  tags: ['autodocs'],
  args: { label: 'Active', tone: 'accent' },
  argTypes: { tone: { control: 'select', options: TONES }, actionTone: { control: 'select', options: TONES } },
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

function ActivationChip({ onToggle }: { onToggle: (isActive: boolean) => void }) {
  const [isActive, setIsActive] = useState(true)
  return (
    <StatusChip
      label={isActive ? 'Active' : 'Inactive'}
      tone={isActive ? 'success' : 'neutral'}
      actionLabel={isActive ? 'Deactivate' : 'Activate'}
      actionTone={isActive ? 'neutral' : 'success'}
      actionIcon={isActive ? X : Check}
      hint={isActive ? 'Stops new orders from this customer' : 'Allows new orders from this customer'}
      onAction={() => {
        setIsActive(!isActive)
        onToggle(!isActive)
      }}
    />
  )
}

/** Flips a status in one press. The hover color shows the status you will get. After a press the chip shows the new status, and offers the way back once the pointer or focus has left. */
export const ActivateDeactivate: Story = {
  args: { onAction: fn() },
  render: (args) => <ActivationChip onToggle={() => args.onAction?.()} />,
  play: async ({ canvas, canvasElement, userEvent }) => {
    const chip = canvas.getByRole('button', { name: 'Active, Deactivate' })
    chip.focus()
    await waitFor(() => expect(portal(canvasElement).getByRole('tooltip')).toHaveTextContent('Stops new orders from this customer'))
    await userEvent.keyboard('{Enter}')
    await expect(canvas.getByRole('button', { name: 'Inactive, Activate' })).toHaveFocus()
    await expect(canvas.getByText('Inactive')).toBeVisible()
    await expect(canvas.getByText('Activate')).not.toBeVisible()
    await userEvent.tab()
    canvas.getByRole('button').focus()
    await waitFor(() => expect(canvas.getByText('Activate')).toBeVisible())
  },
}

/** The change needs a reason, so it opens a dialog. The "…" and the tooltip say so first. */
export const OpensDialog: Story = {
  args: {
    label: 'Open',
    tone: 'warning',
    actionLabel: 'Change status',
    actionTone: 'accent',
    opensDialog: true,
    hint: 'Choose a new status and add a note',
    onAction: fn(),
  },
  play: async ({ canvas }) => {
    await expect(canvas.getByRole('button', { name: 'Open, Change status' })).toHaveAttribute('aria-haspopup', 'dialog')
  },
}

/** Not allowed right now. It still takes focus, so everyone can read why. */
export const Disabled: Story = {
  args: { label: 'Delivered', tone: 'success', disabled: true, hint: 'Delivered orders cannot be changed', onAction: fn() },
  play: async ({ args, canvas, canvasElement, userEvent }) => {
    const chip = canvas.getByRole('button')
    chip.focus()
    await waitFor(() => expect(portal(canvasElement).getByRole('tooltip')).toHaveTextContent('Delivered orders cannot be changed'))
    await userEvent.keyboard('{Enter} ')
    await userEvent.click(chip)
    await expect(args.onAction).not.toHaveBeenCalled()
    await waitFor(() => expect(portal(canvasElement).getByRole('tooltip')).toBeInTheDocument())
  },
}

function DeliverChip() {
  const [isDelivered, setIsDelivered] = useState(false)
  return (
    <StatusChip
      label={isDelivered ? 'Delivered' : 'On the way'}
      tone={isDelivered ? 'success' : 'accent'}
      actionLabel="Mark delivered"
      actionTone="success"
      disabled={isDelivered}
      hint={isDelivered ? 'Delivered orders cannot be changed' : undefined}
      onAction={() => setIsDelivered(true)}
    />
  )
}

/** A one-way change. The chip locks after the press and keeps focus, so the reason is read right away. */
export const LocksAfterPress: Story = {
  render: () => <DeliverChip />,
  play: async ({ canvas, userEvent }) => {
    canvas.getByRole('button').focus()
    await userEvent.keyboard('{Enter}')
    await expect(canvas.getByRole('button', { name: /^Delivered/ })).toHaveFocus()
  },
}

function FilterChips() {
  const [isOverdueOnly, setIsOverdueOnly] = useState(true)
  const [isHeldOnly, setIsHeldOnly] = useState(false)
  return (
    <div className="flex gap-2">
      <StatusChip label="Overdue" tone="danger" isPressed={isOverdueOnly} onAction={() => setIsOverdueOnly(!isOverdueOnly)} />
      <StatusChip label="On hold" tone="warning" isPressed={isHeldOnly} onAction={() => setIsHeldOnly(!isHeldOnly)} />
    </div>
  )
}

/** Chips as on/off filters: filled when on, outlined when off, and the label stays put. */
export const Filters: Story = {
  render: () => <FilterChips />,
  play: async ({ canvas, userEvent }) => {
    const chip = canvas.getByRole('button', { name: 'On hold' })
    await expect(chip).toHaveAttribute('aria-pressed', 'false')
    const width = chip.offsetWidth
    await userEvent.click(chip)
    await expect(chip).toHaveAttribute('aria-pressed', 'true')
    await expect(chip.offsetWidth).toBe(width)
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
