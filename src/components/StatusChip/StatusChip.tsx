import { cva } from 'class-variance-authority'
import { type LucideIcon, Pencil } from 'lucide-react'
import { useState } from 'react'

import { HintTooltip } from '@/components/HintTooltip/HintTooltip'
import { cn } from '@/lib/utils'

const statusChipVariants = cva('inline-flex h-7 items-center gap-1 rounded-full px-2.5 font-medium text-xs', {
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

export type StatusTone = 'neutral' | 'accent' | 'success' | 'warning' | 'danger'

export interface StatusChipProps {
  /** The status text, such as "Active". */
  label: string
  /** The status color. Use alarm tones sparingly. */
  tone?: StatusTone
  /** Text that replaces the label on hover and focus, and joins the accessible name. */
  actionLabel?: string
  /** The color on hover and focus. Set it to the resulting status, so the chip previews what pressing it does. */
  actionTone?: StatusTone
  /** The symbol beside the action text. */
  actionIcon?: LucideIcon
  /** Makes the chip a button that changes the status. */
  onAction?: () => void
  /** A tooltip that explains the action, or why it is unavailable. Only for chips with `onAction`. */
  hint?: string
  /** The action opens a dialog: adds "…" to the action text and tells screen readers. */
  opensDialog?: boolean
  /** Ignores presses. The chip stays focusable so its `hint` can say why. */
  disabled?: boolean
  /** Makes the chip an on/off filter whose label never changes. Outlined when off, filled when on. */
  isPressed?: boolean
  /** Classes for the chip. */
  className?: string
}

/** A status pill. With `onAction`, it becomes its own change button, swapping in the action label without shifting layout. */
export function StatusChip({
  label,
  tone,
  actionLabel = 'Change',
  actionTone = tone,
  actionIcon: ActionIcon = Pencil,
  onAction,
  hint,
  opensDialog = false,
  disabled = false,
  isPressed,
  className,
}: StatusChipProps) {
  const [isJustPressed, setIsJustPressed] = useState(false)
  if (onAction == null) return <span className={cn(statusChipVariants({ tone }), className)}>{label}</span>

  const isToggle = isPressed != null
  const isSwapping = !isToggle && !disabled

  return (
    <HintTooltip hint={hint} opensOnPress={disabled}>
      <button
        type="button"
        aria-label={isToggle ? label : `${label}, ${actionLabel}`}
        aria-pressed={isPressed}
        aria-haspopup={opensDialog ? 'dialog' : undefined}
        aria-disabled={disabled || undefined}
        onClick={() => {
          if (disabled) return
          setIsJustPressed(true)
          onAction()
        }}
        onPointerLeave={() => setIsJustPressed(false)}
        onBlur={() => setIsJustPressed(false)}
        className={cn(
          'group relative inline-grid cursor-pointer rounded-full outline-none after:absolute after:inset-x-0 after:-inset-y-1 focus-visible:ring-[3px] focus-visible:ring-ring/50 aria-disabled:cursor-not-allowed',
          isToggle && 'aria-disabled:opacity-50',
          className,
        )}
      >
        <span
          className={cn(
            statusChipVariants({ tone }),
            'justify-center border border-transparent [grid-area:1/1]',
            isToggle && 'transition-colors duration-150 ease-out motion-reduce:transition-none',
            isPressed === false && 'border-border bg-transparent text-muted-foreground group-hover:text-foreground dark:bg-transparent dark:text-muted-foreground',
            isSwapping && !isJustPressed && 'group-hover:invisible group-focus-visible:invisible',
          )}
        >
          {label}
          {isSwapping && <Pencil aria-hidden className="hidden size-3 pointer-coarse:block" />}
        </span>
        {isSwapping && (
          <span
            className={cn(
              statusChipVariants({ tone: actionTone }),
              'invisible justify-center [grid-area:1/1]',
              !isJustPressed && 'group-hover:visible group-focus-visible:visible',
            )}
          >
            <ActionIcon aria-hidden className="size-3" />
            {opensDialog ? `${actionLabel}…` : actionLabel}
          </span>
        )}
      </button>
    </HintTooltip>
  )
}
