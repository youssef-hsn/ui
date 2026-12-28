import type { Meta, StoryObj } from '@storybook/react-vite'
import { expect } from 'storybook/test'

import { StatusChip } from '@/components/StatusChip/StatusChip'

import { RecordFacts } from './RecordFacts'

const meta = {
  title: 'Components/RecordFacts',
  component: RecordFacts,
  parameters: {
    layout: 'centered',
    docs: {
      description: {
        component: [
          'A record’s facts as a description list: a muted label over its value. It is the content of the record page’s facts column, and it reads the same across a phone-width page, where it fills as many columns as fit.',
          'A fact with no value prints "Not set" in muted text, so an empty field is never mistaken for a missing one. Values may be any node: a link, a chip, formatted text.',
          '**State.** None. The caller owns the facts.',
          '**Optimization.** Plain markup. Columns come from one CSS grid rule, so nothing is measured and long values wrap instead of widening the list.',
        ].join('\n\n'),
      },
    },
  },
  tags: ['autodocs'],
  argTypes: { facts: { control: 'object' } },
  decorators: [
    (Story) => (
      <div className="w-72">
        <Story />
      </div>
    ),
  ],
  args: {
    facts: [
      { label: 'Category', value: 'Fasteners' },
      { label: 'Unit', value: 'Piece' },
      { label: 'Reorder point', value: '120' },
      { label: 'Supplier', value: 'Northwind Supply' },
    ],
  },
} satisfies Meta<typeof RecordFacts>

export default meta
type Story = StoryObj<typeof meta>

/** Label over value, one column in a narrow facts column. */
export const Default: Story = {
  play: async ({ canvas }) => {
    await expect(canvas.getAllByRole('term')).toHaveLength(4)
    await expect(canvas.getByText('Supplier').nextElementSibling).toHaveTextContent('Northwind Supply')
  },
}

/** A fact with no value reads "Not set", for a missing value and an empty string alike. */
export const NotSet: Story = {
  args: {
    facts: [
      { label: 'Category', value: 'Fasteners' },
      { label: 'Supplier' },
      { label: 'Barcode', value: '' },
    ],
  },
  play: async ({ canvas }) => {
    await expect(canvas.getAllByText('Not set')).toHaveLength(2)
    await expect(canvas.getByText('Supplier').nextElementSibling).toHaveTextContent('Not set')
    await expect(canvas.getByText('Barcode').nextElementSibling).toHaveTextContent('Not set')
  },
}

/** Values can be any node. */
export const RichValues: Story = {
  args: {
    facts: [
      { label: 'Status', value: <StatusChip label="Active" tone="success" /> },
      { label: 'Supplier', value: <a href="#supplier" className="text-primary-deep underline-offset-4 hover:underline">Northwind Supply</a> },
    ],
  },
  play: async ({ canvas }) => {
    await expect(canvas.getByRole('link', { name: 'Northwind Supply' })).toBeVisible()
  },
}

/** Long values wrap instead of widening the list. */
export const LongValues: Story = {
  args: {
    facts: [
      { label: 'Supplier', value: 'Northwind International Supply and Distribution Company' },
      { label: 'Reference', value: 'ORD-2026-0042-PRODUCT-STEEL-BRACKET-GALVANISED-40MM-REV-C' },
    ],
  },
  play: async ({ canvasElement }) => {
    const list = canvasElement.querySelector('dl') as HTMLElement
    await expect(list.scrollWidth).toBeLessThanOrEqual(list.clientWidth)
  },
}

/** Wide enough for several columns. */
export const Wide: Story = {
  decorators: [
    (Story) => (
      <div className="w-[48rem] max-w-full">
        <Story />
      </div>
    ),
  ],
}

/** The dark theme. */
export const Dark: Story = { globals: { theme: 'dark' } }

/** Mirrored for right-to-left layouts. */
export const RightToLeft: Story = { globals: { direction: 'rtl' } }
