import type { Meta, StoryObj } from '@storybook/react-vite'
import { useState } from 'react'
import { expect, fn, waitFor, within } from 'storybook/test'

import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { portal, waitForMenuToClose } from '@/storyKit/portal'
import { withLargeText } from '@/storyKit/withLargeText'

import { Steps, type StepsProps } from './Steps'
import type { Step } from './stepTypes'

const STEPS: Step[] = [
  { id: 'customer', label: 'Customer', description: 'Who the order is for' },
  { id: 'items', label: 'Items', description: 'Products and quantities' },
  { id: 'delivery', label: 'Delivery', description: 'Where and when to send it' },
  { id: 'notes', label: 'Notes', description: 'Anything the warehouse should know', isOptional: true },
  { id: 'review', label: 'Review', description: 'Check everything, then send' },
]

function OrderFlow(args: StepsProps) {
  const [current, setCurrent] = useState(args.current ?? 0)
  const [furthest, setFurthest] = useState(current)
  const goNext = () => {
    setCurrent(current + 1)
    setFurthest(Math.max(furthest, current + 1))
  }
  const isFinished = current >= args.steps.length
  return (
    <div className="grid gap-6">
      <Steps
        {...args}
        steps={args.steps.map((step, index) => ({ ...step, isComplete: index < furthest }))}
        current={current}
        onStepSelect={(index) => {
          setCurrent(index)
          args.onStepSelect?.(index)
        }}
      />
      <div className="flex justify-between">
        <Button type="button" variant="ghost" disabled={current === 0} onClick={() => setCurrent(current - 1)}>
          Back
        </Button>
        <Button type="button" disabled={isFinished} onClick={goNext}>
          {current >= args.steps.length - 1 ? 'Send order' : 'Next'}
        </Button>
      </div>
    </div>
  )
}

const meta = {
  title: 'Components/Steps',
  component: Steps,
  parameters: {
    docs: {
      description: {
        component: [
          'Where someone is in a multi-step flow. The house style is `line`: numbered circles joined by a line that fills as they move on. Finished steps turn solid blue with a check, the current one is outlined with a soft halo, and the rest are quiet. Finished steps can be pressed to go back.',
          '`timeline` runs down the page and has room for a description or fields beside each step. `segments` is one bar in equal parts. `compact` is a ring, the step’s name, and what comes next. In a narrow container, `line` and `segments` become `compact` on their own, and pressing it opens the full list.',
          '**State.** Controlled: the caller owns `current` and decides whether moving is allowed. Leave `current` out and set `isComplete` on each step for a checklist done in any order.',
          '**Optimization.** Adapts with CSS container queries, so nothing is measured, nothing flashes on load, and a small dialog gets the same treatment as a phone.',
        ].join('\n\n'),
      },
    },
  },
  tags: ['autodocs'],
  args: { steps: STEPS, current: 2, label: 'New order progress' },
  argTypes: {
    variant: { control: 'select', options: ['line', 'timeline', 'segments', 'compact'] },
    selectable: { control: 'inline-radio', options: ['completed', 'all'] },
    current: { control: { type: 'number', min: 0, max: 5 } },
  },
} satisfies Meta<typeof Steps>

export default meta
type Story = StoryObj<typeof meta>

/** The house style. Finished steps have a check, the current one a halo. */
export const Line: Story = {
  play: async ({ canvas }) => {
    await expect(canvas.getAllByRole('listitem')).toHaveLength(5)
    await expect(canvas.queryByRole('button')).toBeNull()
    await expect(canvas.getByRole('list').querySelector('[aria-current="step"]')).toHaveTextContent('Delivery')
  },
}

/** A working flow. Going back keeps every finished step finished, so nothing looks lost and the person can return to where they were. */
export const Interactive: Story = {
  args: { current: 1, onStepSelect: fn() },
  render: (args) => <OrderFlow {...args} />,
  play: async ({ args, canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole('button', { name: 'Next' }))
    await expect(canvas.queryByRole('button', { name: /^Review/ })).toBeNull()
    await userEvent.click(canvas.getByRole('button', { name: /^Customer.*Completed/ }))
    await expect(args.onStepSelect).toHaveBeenCalledWith(0)
    await expect(canvas.getByRole('list').querySelector('[aria-current="step"]')).toHaveTextContent('Customer')
    await expect(canvas.getByRole('button', { name: /^Customer/ })).toHaveFocus()
    await expect(canvas.getByRole('button', { name: /^Items.*Completed/ })).toBeInTheDocument()
  },
}

/** Editing something that already exists: jump to any step. */
export const JumpAnywhere: Story = {
  args: { selectable: 'all', onStepSelect: fn() },
  play: async ({ args, canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole('button', { name: /^Review/ }))
    await expect(args.onStepSelect).toHaveBeenCalledWith(4)
  },
}

/** A finished step that now needs fixing. */
export const WithError: Story = {
  args: { steps: STEPS.map((step) => (step.id === 'items' ? { ...step, hasError: true } : step)), current: 4, onStepSelect: fn() },
  play: async ({ canvas }) => {
    await expect(canvas.getByRole('button', { name: /^Items.*Completed.*Needs attention/ })).toBeInTheDocument()
  },
}

/** Everything done: `current` is one past the last step. */
export const Finished: Story = { args: { current: STEPS.length } }

/** Down the page, with descriptions. */
export const Timeline: Story = { args: { variant: 'timeline', className: 'max-w-md' } }

function PackingChecklist() {
  const [values, setValues] = useState(['Blue crate', '', ''])
  const names = ['Container', 'Seal number', 'Loading dock']
  return (
    <Steps
      variant="timeline"
      label="Packing checklist"
      className="max-w-md"
      steps={names.map((name, index) => ({
        id: name,
        label: name,
        isComplete: values[index] !== '',
        content: (
          <Input
            aria-label={name}
            value={values[index]}
            onChange={(event) => setValues(values.map((value, position) => (position === index ? event.target.value : value)))}
          />
        ),
      }))}
    />
  )
}

/** Fields beside their steps, filled in any order. Each circle completes when its field does. */
export const TimelineWithFields: Story = {
  render: () => <PackingChecklist />,
  play: async ({ canvas, userEvent }) => {
    await expect(canvas.getAllByText(/Completed/)).toHaveLength(1)
    await userEvent.type(canvas.getByRole('textbox', { name: 'Loading dock' }), 'East')
    await expect(canvas.getAllByText(/Completed/)).toHaveLength(2)
  },
}

/** One bar in equal parts. */
export const Segments: Story = { args: { variant: 'segments' } }

/** One line: a ring, the step’s name, and what comes next. */
export const Compact: Story = {
  args: { variant: 'compact' },
  play: async ({ canvas }) => {
    await expect(canvas.getByText('Next: Notes')).toBeInTheDocument()
    await expect(canvas.getByRole('group', { name: 'New order progress' })).toHaveTextContent('Step 3 of 5: Delivery')
  },
}

/** On a phone, or in a narrow dialog, `line` turns compact. Pressing it opens every step. */
export const NarrowContainer: Story = {
  args: { onStepSelect: fn() },
  render: (args) => (
    <div className="w-80 rounded-lg border p-3">
      <Steps {...args} />
    </div>
  ),
  play: async ({ args, canvas, canvasElement, userEvent }) => {
    await expect(canvas.queryByRole('list')).toBeNull()
    await userEvent.click(canvas.getByRole('button', { name: /Step 3 of 5: Delivery/ }))
    await expect(await portal(canvasElement).findByRole('menuitem', { name: /Review/ })).toHaveAttribute('aria-disabled', 'true')
    await userEvent.click(portal(canvasElement).getByRole('menuitem', { name: /Items/ }))
    await expect(args.onStepSelect).toHaveBeenCalledWith(1)
    await waitForMenuToClose(canvasElement)
  },
}

/** Going back to the first step in a narrow container keeps the control, and the focus, in place. */
export const NarrowInteractive: Story = {
  args: { current: 1, onStepSelect: fn() },
  render: (args) => (
    <div className="w-80 rounded-lg border p-3">
      <OrderFlow {...args} steps={args.steps.slice(0, 3)} />
    </div>
  ),
  play: async ({ canvas, canvasElement, userEvent }) => {
    await userEvent.click(canvas.getByRole('button', { name: /Step 2 of 3: Items/ }))
    await userEvent.click(await portal(canvasElement).findByRole('menuitem', { name: /Customer/ }))
    await waitForMenuToClose(canvasElement)
    await waitFor(() => expect(canvas.getByRole('button', { name: /Step 1 of 3: Customer/ })).toHaveFocus())
  },
}

const NarrowErrors = (args: StepsProps) => {
  const steps = STEPS.map((step) => (step.id === 'items' ? { ...step, hasError: true } : step))
  return (
    <div className="grid w-80 gap-6">
      <Steps {...args} steps={steps} current={4} label="Failed on another step" />
      <Steps {...args} steps={steps} current={1} label="Failed on this step" />
      <Steps {...args} steps={steps} current={STEPS.length} label="Sent back" />
      <Steps {...args} current={3} label="On an optional step" />
    </div>
  )
}

/** A narrow container never hides a problem: it names the step that needs fixing, even when it is not the current one. */
export const NarrowWithErrors: Story = {
  render: NarrowErrors,
  play: async ({ canvas }) => {
    await expect(canvas.getByRole('group', { name: 'Failed on another step' })).toHaveTextContent('Needs attention: Items')
    await expect(canvas.getByRole('group', { name: 'Failed on this step' })).toHaveTextContent('Needs attention')
    const sentBack = canvas.getByRole('group', { name: 'Sent back' })
    await expect(sentBack).toHaveTextContent('Needs attention: Items')
    await expect(sentBack).not.toHaveTextContent('All steps complete')
    await expect(canvas.getByRole('group', { name: 'On an optional step' })).toHaveTextContent('Optional')
  },
}

const LONG_LABELS = ['Customer and billing contact information', 'Items, quantities, and special packaging', 'Notes']

/** Long names wrap to two lines and then shorten, without pushing other steps out. Keep real ones to a word or two. */
export const LongLabels: Story = {
  args: { steps: LONG_LABELS.map((label) => ({ id: label, label })), current: 1 },
  render: (args) => (
    <div className="w-[33rem]">
      <Steps {...args} />
    </div>
  ),
  play: async ({ canvas }) => {
    const list = canvas.getByRole('list')
    await expect(list.scrollWidth).toBeLessThanOrEqual(list.clientWidth)
    const notes = within(list).getByText('Notes')
    await expect(notes.offsetWidth).toBeGreaterThan(30)
  },
}

/** In a medium width, circles stay and only the current step keeps its label. */
export const MediumContainer: Story = {
  render: (args) => (
    <div className="w-[36rem]">
      <Steps {...args} />
    </div>
  ),
}

/** Two steps, the most common case in a dialog. */
export const TwoSteps: Story = { args: { steps: STEPS.slice(0, 2), current: 1, className: 'max-w-xl' } }

/** Text at 150%: the layout gives way before the labels collide. */
export const LargeText: Story = { decorators: [withLargeText] }

const AllLayouts = (args: StepsProps) => (
  <div className="grid gap-10">
    <Steps {...args} variant="line" />
    <Steps {...args} variant="segments" />
    <Steps {...args} variant="compact" />
    <Steps {...args} variant="timeline" />
  </div>
)

/** Every layout in the dark theme. */
export const Dark: Story = { render: AllLayouts, globals: { theme: 'dark' } }

/** Every layout right to left. Lines fill from the right. */
export const RightToLeft: Story = { render: AllLayouts, globals: { direction: 'rtl' } }
