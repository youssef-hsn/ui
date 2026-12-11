import type { Meta, StoryObj } from '@storybook/react-vite'
import { fn, userEvent, within } from 'storybook/test'

import { NavUser } from './NavUser'
import { sampleUser, userExtraItems, withSidebar } from './story-helpers'

const meta = {
  title: 'Components/CollapsibleSidebar/NavUser',
  component: NavUser,
  parameters: {
    layout: 'fullscreen',
    docs: {
      description: {
        component:
          'The footer user row: avatar + name/email that opens a dropdown of account actions and log out. Shows a loading skeleton until a `user` is provided.',
      },
    },
  },
  tags: ['autodocs'],
  decorators: [withSidebar],
  args: { user: sampleUser, onLogout: fn() },
  argTypes: { user: { control: false } },
} satisfies Meta<typeof NavUser>

export default meta
type Story = StoryObj<typeof meta>

/** Loaded user with name, email and avatar fallback initials. */
export const Default: Story = {}

/** Loading skeleton shown until the user resolves. */
export const Loading: Story = {
  args: { user: undefined, isLoading: true },
}

/** Avatar only — for permanently narrow footers. */
export const AlwaysCollapsed: Story = {
  args: { alwaysCollapse: true },
}

/** Extra items appended above "Log out" in the menu. */
export const WithExtraItems: Story = {
  args: { extraItems: userExtraItems },
}

/** The dropdown menu opened, showing all account actions. */
export const MenuOpen: Story = {
  args: { extraItems: userExtraItems },
  parameters: { a11y: { test: 'todo' } },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement)
    await userEvent.click(canvas.getByRole('button', { name: /ada lovelace/i }))
  },
}
