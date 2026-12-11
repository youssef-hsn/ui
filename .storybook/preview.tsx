import type { Decorator, Preview, StoryContext } from '@storybook/react-vite'
import { Direction as RadixDirection } from 'radix-ui'
import { useEffect, useLayoutEffect } from 'react'

import '../src/index.css'

type Theme = 'light' | 'dark'
type Direction = 'ltr' | 'rtl'

/** Docs pages render many stories at once, so the page follows the toolbar, not a story's pinned globals. */
const pageGlobalsOf = (context: StoryContext) =>
  context.viewMode === 'docs' ? context.userGlobals : context.globals

/** Toggles a `.dark` class on the document root; a story pinned to another theme on a docs page gets its own scope. */
const withTheme: Decorator = (Story, context) => {
  const theme: Theme = context.globals.theme ?? 'light'
  const pageTheme: Theme = pageGlobalsOf(context).theme ?? 'light'
  useEffect(() => {
    const root = document.documentElement
    root.classList.toggle('dark', pageTheme === 'dark')
    return () => root.classList.remove('dark')
  }, [pageTheme])
  if (theme === pageTheme) return <Story />
  return (
    <div className={theme === 'dark' ? 'dark rounded-lg bg-background p-4 text-foreground' : undefined}>
      <Story />
    </div>
  )
}

/** Sets `dir` on the document root and Radix's direction context; a story pinned to another direction on a docs page gets its own scope. */
const withDirection: Decorator = (Story, context) => {
  const direction: Direction = context.globals.direction ?? 'ltr'
  const pageDirection: Direction = pageGlobalsOf(context).direction ?? 'ltr'
  useLayoutEffect(() => {
    const root = document.documentElement
    root.dir = pageDirection
    return () => {
      root.dir = 'ltr'
    }
  }, [pageDirection])
  const story = (
    <RadixDirection.Provider dir={direction}>
      <Story />
    </RadixDirection.Provider>
  )
  if (direction === pageDirection) return story
  return <div dir={direction}>{story}</div>
}

const preview: Preview = {
  decorators: [withTheme, withDirection],
  globalTypes: {
    theme: {
      description: 'Global theme for components',
      defaultValue: 'light',
      toolbar: {
        title: 'Theme',
        icon: 'circlehollow',
        items: [
          { value: 'light', title: 'Light', icon: 'sun' },
          { value: 'dark', title: 'Dark', icon: 'moon' },
        ],
        dynamicTitle: true,
      },
    },
    direction: {
      description: 'Text direction',
      defaultValue: 'ltr',
      toolbar: {
        title: 'Direction',
        icon: 'transfer',
        items: [
          { value: 'ltr', title: 'Left to right' },
          { value: 'rtl', title: 'Right to left' },
        ],
        dynamicTitle: true,
      },
    },
  },
  initialGlobals: {
    theme: 'light',
    direction: 'ltr',
  },
  parameters: {
    a11y: { test: 'error' },
    options: {
      storySort: { order: ['Foundations', 'Workflow', 'Patterns', 'Components'] },
    },
    controls: {
      matchers: {
        color: /(background|color)$/i,
        date: /Date$/i,
      },
    },
  },
}

export default preview
