import type { Meta, StoryObj } from '@storybook/react-vite'
import { fn, userEvent, within } from 'storybook/test'

import { NavRecents } from './NavRecents'
import { recents, withSidebar } from './story-helpers'

const meta = {
  title: 'Components/CollapsibleSidebar/NavRecents',
  component: NavRecents,
  parameters: {
    layout: 'fullscreen',
    docs: {
      description: {
        component:
          'A "Recents" section with an expand/collapse toggle and a per-row copy-link action (hover a row to reveal it). Renders nothing when there are no recents.',
      },
    },
  },
  tags: ['autodocs'],
  decorators: [withSidebar],
  args: { recents, collapsedCount: 2, onClear: fn() },
  argTypes: { recents: { control: false } },
} satisfies Meta<typeof NavRecents>

export default meta
type Story = StoryObj<typeof meta>

/** Collapsed to `collapsedCount` rows with a "More" toggle. */
export const Collapsed: Story = {}

/** Expanded via the "More" toggle — reveals the Show Less / Clear footer. */
export const Expanded: Story = {
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement)
    await userEvent.click(canvas.getByRole('button', { name: /more/i }))
  },
}

/** No `onClear` — the Clear action is omitted from the expanded footer. */
export const WithoutClear: Story = {
  args: { onClear: undefined },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement)
    await userEvent.click(canvas.getByRole('button', { name: /more/i }))
  },
}

/** Empty recents — the section renders `null`. */
export const Empty: Story = {
  args: { recents: [] },
}
