import type { Meta, StoryObj } from '@storybook/react-vite'
import { expect } from 'storybook/test'

import { ProgressCount, type ProgressCountVariant } from './ProgressCount'

const VARIANTS: ProgressCountVariant[] = ['fraction', 'sentence', 'ring', 'bar', 'dots', 'blocks']

const Gallery = ({ values }: { values: [value: number, total: number][] }) => (
  <dl className="grid max-w-2xl grid-cols-[auto_1fr] items-center gap-x-8 gap-y-5">
    {VARIANTS.map((variant) => (
      <div key={variant} className="contents">
        <dt className="font-medium text-sm capitalize">{variant}</dt>
        <dd className="flex flex-wrap items-center gap-6">
          {values.map(([value, total]) => (
            <ProgressCount key={value} variant={variant} value={value} total={total} label="Items packed" className={variant === 'bar' ? 'w-36' : undefined} />
          ))}
        </dd>
      </div>
    ))}
  </dl>
)

const meta = {
  title: 'Components/ProgressCount',
  component: ProgressCount,
  parameters: {
    docs: {
      description: {
        component: [
          'X out of Y, in the form that suits the space: `fraction` in dense tables, `sentence` in running text, `ring` beside a row or on a card, `bar` where there is width, `dots` and `blocks` for small totals people can count at a glance.',
          'The number done is dark and the total is muted, digits keep their width, and the pair always reads left to right. The fill is blue and turns green when everything is done. Set `isPosition` for a place in a sequence, such as page 5 of 5, where reaching the end is not an achievement.',
          '**State.** None: pass `value` and `total`.',
          '**Optimization.** Plain elements and one small SVG. Impossible input is safe: a zero total is empty, and going over fills the shape while the text stays honest.',
        ].join('\n\n'),
      },
    },
  },
  tags: ['autodocs'],
  args: { value: 3, total: 5, label: 'Items packed' },
  argTypes: {
    variant: { control: 'select', options: VARIANTS },
    tone: { control: 'select', options: ['accent', 'success', 'warning', 'danger'] },
    size: { control: 'inline-radio', options: ['sm', 'md'] },
  },
} satisfies Meta<typeof ProgressCount>

export default meta
type Story = StoryObj<typeof meta>

/** "3 / 5", read aloud as "3 of 5". */
export const Fraction: Story = {
  play: async ({ canvas }) => {
    await expect(canvas.getByText('Items packed: 3 of 5')).toBeInTheDocument()
  },
}

/** Words, for a line of text. The sentence is yours to phrase. */
export const Sentence: Story = {
  args: { variant: 'sentence', labels: { sentence: (value, total) => `${value} of ${total} items packed` }, label: undefined },
}

/** A small ring for rows and lists. */
export const Ring: Story = {
  args: { variant: 'ring' },
  play: async ({ canvas }) => {
    const ring = canvas.getByRole('progressbar', { name: 'Items packed' })
    await expect(ring).toHaveAttribute('aria-valuenow', '60')
    await expect(ring).toHaveAttribute('aria-valuetext', '3 of 5')
  },
}

/** A larger ring with the numbers inside. Longer numbers move beside it. */
export const RingWithNumbers: Story = {
  render: () => (
    <div className="flex items-center gap-8">
      <ProgressCount variant="ring" size="md" value={3} total={5} label="Items packed" />
      <ProgressCount variant="ring" size="md" value={5} total={5} label="Orders sent" />
      <ProgressCount variant="ring" size="md" value={118} total={240} label="Stock counted" />
    </div>
  ),
}

/** A bar fills the width it is given. */
export const Bar: Story = { args: { variant: 'bar', className: 'max-w-sm' } }

/** One dot each. */
export const Dots: Story = {
  args: { variant: 'dots' },
  play: async ({ canvasElement }) => {
    await expect(canvasElement.querySelectorAll('[data-filled="true"]')).toHaveLength(3)
    await expect(canvasElement.querySelectorAll('[data-filled="false"]')).toHaveLength(2)
  },
}

/** Slanted blocks, a little more playful. */
export const Blocks: Story = { args: { variant: 'blocks' } }

/** Above ten, dots and blocks become a bar. */
export const ManyDots: Story = {
  args: { variant: 'dots', value: 14, total: 40, className: 'max-w-sm' },
  play: async ({ canvasElement }) => {
    await expect(canvasElement.querySelector('[data-filled]')).toBeNull()
  },
}

/** Every variant when empty, under way, and done. */
export const AllVariants: Story = {
  render: () => <Gallery values={[[0, 5], [3, 5], [5, 5]]} />,
}

/** Every variant in the dark theme. */
export const AllVariantsDark: Story = { ...AllVariants, globals: { theme: 'dark' } }

/** Every variant right to left. Fills start from the right; "3 / 5" keeps its order. */
export const RightToLeft: Story = { ...AllVariants, globals: { direction: 'rtl' } }

/** Page 5 of 5 is a place, not an achievement, so it stays blue. */
export const Position: Story = {
  args: { variant: 'dots', value: 5, total: 5, isPosition: true, label: 'Page' },
}

/** A tone of your own, for a count that is running late. */
export const CustomTone: Story = { args: { variant: 'bar', tone: 'danger', value: 1, className: 'max-w-sm' } }

/** Nothing to do, and more done than planned. Neither breaks. */
export const OddCounts: Story = {
  render: () => (
    <div className="grid justify-items-start gap-6">
      <Gallery values={[[0, 0]]} />
      <Gallery values={[[7, 5]]} />
    </div>
  ),
  play: async ({ canvas, canvasElement }) => {
    for (const bar of canvas.getAllByRole('progressbar')) {
      await expect(['0', '100']).toContain(bar.getAttribute('aria-valuenow'))
    }
    await expect(canvasElement.textContent).not.toMatch(/NaN|Infinity/)
    await expect(canvas.getAllByText('Items packed: 7 of 5')).toHaveLength(2)
  },
}
