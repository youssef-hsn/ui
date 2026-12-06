import { cva } from 'class-variance-authority'
import { Pencil } from 'lucide-react'

import { cn } from '@/lib/utils'

const statusChipVariants = cva('inline-flex h-7 items-center rounded-full px-2.5 font-medium text-xs', {
  variants: {
    tone: {
      neutral: 'bg-secondary text-secondary-foreground',
      accent: 'bg-primary text-primary-foreground dark:bg-primary/30 dark:text-foreground',
      success: 'bg-success text-success-foreground',
      warning: 'bg-warning text-warning-foreground',
      danger: 'bg-destructive text-destructive-foreground dark:bg-destructive/30 dark:text-foreground',
    },
  },
  defaultVariants: { tone: 'neutral' },
})

export interface StatusChipProps {
  /** The status text, such as "Active". */
  label: string
  /** The status color. Use alarm tones sparingly. */
  tone?: 'neutral' | 'accent' | 'success' | 'warning' | 'danger'
  /** Text that replaces the label on hover and focus, and joins the accessible name. */
  actionLabel?: string
  /** Makes the chip a button that changes the status. */
  onAction?: () => void
  /** Classes for the chip. */
  className?: string
}

/** A status pill. With `onAction`, it becomes its own change button, swapping in the action label without shifting layout. */
export function StatusChip({ label, tone, actionLabel = 'Change', onAction, className }: StatusChipProps) {
  if (onAction == null) return <span className={cn(statusChipVariants({ tone }), className)}>{label}</span>

  return (
    <button
      type="button"
      aria-label={`${label}, ${actionLabel}`}
      onClick={onAction}
      className={cn(
        statusChipVariants({ tone }),
        'group grid cursor-pointer outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50',
        className,
      )}
    >
      <span className="[grid-area:1/1] group-hover:invisible group-focus-visible:invisible">{label}</span>
      <span className="invisible inline-flex items-center justify-center gap-1 [grid-area:1/1] group-hover:visible group-focus-visible:visible">
        <Pencil aria-hidden className="size-3" />
        {actionLabel}
      </span>
    </button>
  )
}
