import type { ComponentProps } from 'react'
import { ChevronsUpDown } from 'lucide-react'

import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils'

export interface ComboboxTriggerProps extends ComponentProps<typeof Button> {
  /** Text shown in the trigger: the selection, a count, or a placeholder. */
  text: string
  /** Mutes the text when nothing is selected. */
  isEmpty: boolean
  /** Blocked by a parent field: focusable and announced, but refuses to open. */
  isBlocked: boolean
  /** Whether the popover is open. */
  isOpen: boolean
}

/** The outline button that opens a combobox. Receives Radix trigger props through `asChild`. */
export function ComboboxTrigger({ text, isEmpty, isBlocked, isOpen, className, ...props }: ComboboxTriggerProps) {
  return (
    <Button
      type="button"
      variant="outline"
      role="combobox"
      aria-expanded={isOpen}
      aria-haspopup="listbox"
      aria-disabled={isBlocked || undefined}
      data-blocked={isBlocked || undefined}
      className={cn(
        'h-9 w-full justify-between font-normal',
        'data-blocked:cursor-not-allowed data-blocked:opacity-50 data-blocked:hover:bg-background data-blocked:hover:text-foreground',
        className,
      )}
      {...props}
    >
      <span className={cn('truncate', isEmpty && 'text-muted-foreground')}>{text}</span>
      <ChevronsUpDown aria-hidden className="size-4 shrink-0 opacity-50" />
    </Button>
  )
}
