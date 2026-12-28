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

/** Renders the story with the root font size at 150%, restored on unmount. Docs pages share one root, so there it stays at 100%. */
export const withLargeText: Decorator = (Story, { viewMode }) => {
  if (viewMode === 'docs') return <Story />
  return (
    <LargeText>
      <Story />
    </LargeText>
  )
}
