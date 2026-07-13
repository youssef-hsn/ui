import type { Meta, StoryObj } from '@storybook/react-vite'

import { NavSecondary } from './NavSecondary'
import { secondaryItems, withSidebar } from './story-helpers'

const meta = {
  title: 'Components/CollapsibleSidebar/NavSecondary',
  component: NavSecondary,
  parameters: {
    layout: 'fullscreen',
    docs: {
      description: {
        component:
          'A compact secondary link group (support / feedback / settings), typically pinned near the footer. Renders with the small button size.',
      },
    },
  },
  tags: ['autodocs'],
  decorators: [withSidebar],
  args: { items: secondaryItems },
  argTypes: { items: { control: false } },
} satisfies Meta<typeof NavSecondary>

export default meta
type Story = StoryObj<typeof meta>

/** The default support / feedback / settings links. */
export const Default: Story = {}

/** With one link marked active. */
export const WithActive: Story = {
  args: {
    items: secondaryItems.map((item, i) => ({ ...item, isActive: i === 0 })),
  },
}
