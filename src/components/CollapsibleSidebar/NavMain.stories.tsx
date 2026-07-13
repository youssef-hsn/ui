import type { Meta, StoryObj } from '@storybook/react-vite'
import { fn } from 'storybook/test'

import { NavMain } from './NavMain'
import { flatItems, mainItems, withSidebar } from './story-helpers'

const meta = {
  title: 'Components/CollapsibleSidebar/NavMain',
  component: NavMain,
  parameters: {
    layout: 'fullscreen',
    docs: {
      description: {
        component:
          'Primary navigation: flat links plus collapsible groups of nested sub-links. Shown inside a real sidebar shell.',
      },
    },
  },
  tags: ['autodocs'],
  decorators: [withSidebar],
  args: { items: mainItems, onNavigate: fn() },
  argTypes: { items: { control: false } },
} satisfies Meta<typeof NavMain>

export default meta
type Story = StoryObj<typeof meta>

/** Flat links and nested collapsible groups (the "Dashboard" item is active). */
export const Default: Story = {}

/** Only flat links — no nested groups. */
export const FlatLinks: Story = {
  args: { items: flatItems },
}

/** A custom section heading. */
export const CustomLabel: Story = {
  args: { label: 'Explore' },
}
