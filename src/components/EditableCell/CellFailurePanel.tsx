import { CircleAlert } from 'lucide-react'
import { Popover as PopoverPrimitive } from 'radix-ui'

import { Button } from '@/components/ui/button'

export interface CellFailurePanelProps {
  /** Names the panel for screen readers, such as "Warehouse for order SO-1042 not saved". */
  title: string
  /** Why the save failed, in a sentence. */
  message: string
  /** Text of the button that repeats the pick. */
  retryLabel: string
  /** Text of the button that leaves the old value, such as "Keep East dock". */
  keepLabel: string
  /** Repeats the pick that failed. */
  onRetry: () => void
  /** Closes the panel and leaves the old value. */
  onKeep: () => void
}

/** Why a cell did not save, anchored to it so the table keeps its shape. Stays until answered and never takes focus by itself. */
export function CellFailurePanel({ title, message, retryLabel, keepLabel, onRetry, onKeep }: CellFailurePanelProps) {
  // Rendered in place, not in a portal, so Tab goes from the cell straight to its buttons.
  return (
    <PopoverPrimitive.Content
      role="group"
      aria-label={title}
      align="start"
      sideOffset={4}
      collisionPadding={16}
      hideWhenDetached
      onOpenAutoFocus={(event) => event.preventDefault()}
      onCloseAutoFocus={(event) => event.preventDefault()}
      onInteractOutside={(event) => event.preventDefault()}
      className="fade-in-0 z-50 grid w-72 max-w-(--radix-popover-content-available-width) animate-in gap-3 whitespace-normal rounded-md border bg-popover p-4 text-start font-normal text-popover-foreground text-sm shadow-md duration-150 motion-reduce:animate-none"
    >
      <p role="alert" className="flex items-start gap-2">
        <CircleAlert aria-hidden className="mt-0.5 size-4 shrink-0 text-destructive" />
        <span className="wrap-anywhere min-w-0">{message}</span>
      </p>
      <div className="flex flex-wrap gap-2">
        <Button type="button" variant="outline" size="sm" onClick={onRetry}>
          {retryLabel}
        </Button>
        <Button type="button" variant="ghost" size="sm" onClick={onKeep}>
          {keepLabel}
        </Button>
      </div>
    </PopoverPrimitive.Content>
  )
}
