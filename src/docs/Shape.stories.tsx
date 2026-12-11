import type { Meta, StoryObj } from '@storybook/react-vite'
import { expect } from 'storybook/test'

import { ShapeComparison } from './ShapeComparison'

const meta = {
  title: 'Foundations/Shape',
  component: ShapeComparison,
  parameters: {
    layout: 'centered',
    docs: {
      description: {
        component:
          'Squircle corners are the default shape. The overlay shows the intended curve in every browser; the live row shows what this browser draws.',
      },
    },
  },
} satisfies Meta<typeof ShapeComparison>

export default meta
type Story = StoryObj<typeof meta>

/** Circular and squircle corners side by side, as an outline and as live elements. */
export const Comparison: Story = {
  play: async ({ canvas }) => {
    if (!CSS.supports('corner-shape', 'squircle')) return
    const shapeOf = (id: string) =>
      getComputedStyle(canvas.getByTestId(id)).getPropertyValue('corner-top-left-shape')
    await expect(shapeOf('squircle-card')).toMatch(/squircle|superellipse\(2\)/)
    await expect(shapeOf('round-card')).toMatch(/round|superellipse\(1\)/)
  },
}
