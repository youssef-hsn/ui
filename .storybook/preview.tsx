import type { Preview, Decorator } from '@storybook/react-vite'
import { useEffect, useLayoutEffect } from 'react'

import '../src/index.css'

/** Toggles a `.dark` class on the document root so the light/dark tokens show. */
const withTheme: Decorator = (Story, context) => {
  const theme = context.globals.theme ?? 'light'
  useEffect(() => {
    const root = document.documentElement
    root.classList.toggle('dark', theme === 'dark')
    return () => root.classList.remove('dark')
  }, [theme])
  return <Story />
}

/** Sets `dir` on the document root so logical utilities and mirrored icons can be checked. */
const withDirection: Decorator = (Story, context) => {
  const direction = context.globals.direction ?? 'ltr'
  useLayoutEffect(() => {
    const root = document.documentElement
    root.dir = direction
    return () => {
      root.dir = 'ltr'
    }
  }, [direction])
  return <Story />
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
