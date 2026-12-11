import type { Decorator } from '@storybook/react-vite'
import { type ReactNode, useLayoutEffect } from 'react'

function LargeText({ children }: { children: ReactNode }) {
  useLayoutEffect(() => {
    const root = document.documentElement
    const previous = root.style.fontSize
    root.style.fontSize = '150%'
    return () => {
      root.style.fontSize = previous
    }
  }, [])
  return children
}

/** Renders the story with the root font size at 150%, restored on unmount. */
export const withLargeText: Decorator = (Story) => (
  <LargeText>
    <Story />
  </LargeText>
)
