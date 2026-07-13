import type { ReactNode } from 'react'

export interface ButtonProps {
  /** Button contents */
  children: ReactNode
  /** Visual style of the button */
  variant?: 'primary' | 'secondary'
  /** Optional click handler */
  onClick?: () => void
}

const variants = {
  primary: { background: '#1ea7fd', color: '#ffffff' },
  secondary: { background: '#e6e6e6', color: '#333333' },
} as const

/** A simple, themeable button. */
export function Button({ children, variant = 'primary', onClick }: ButtonProps) {
  return (
    <button
      type="button"
      onClick={onClick}
      style={{
        border: 'none',
        borderRadius: 6,
        padding: '10px 16px',
        fontFamily: 'system-ui, sans-serif',
        fontWeight: 600,
        cursor: 'pointer',
        ...variants[variant],
      }}
    >
      {children}
    </button>
  )
}
