import { cva } from 'class-variance-authority'
import { ChevronDown, ChevronsUpDown, Loader2, Plus } from 'lucide-react'
import type { ComponentProps } from 'react'

import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils'

import type { ComboboxAppearance } from './comboboxTypes'

const triggerVariants = cva(
  'h-9 data-blocked:cursor-not-allowed data-blocked:opacity-50 data-blocked:hover:bg-background data-blocked:hover:text-foreground',
  {
    variants: {
      appearance: {
        field: 'w-full justify-between font-normal',
        action: '',
        cell: '-ms-2.5 h-8 max-w-full justify-self-start gap-1.5 px-2.5 font-normal has-[>svg]:px-2.5',
      },
    },
  },
)

const TRAILING_ICON = {
  field: <ChevronsUpDown aria-hidden className="size-4 shrink-0 opacity-50" />,
  action: null,
  cell: <ChevronDown aria-hidden className="size-3.5 shrink-0 text-muted-foreground" />,
} satisfies Record<ComboboxAppearance, unknown>

export interface ComboboxTriggerProps extends ComponentProps<typeof Button> {
  /** Text shown in the trigger: the selection, a count, or a placeholder. */
  text: string
  /** Mutes the text when nothing is selected. */
  isEmpty: boolean
  /** Blocked by a parent field: focusable and announced, but refuses to open. */
  isBlocked: boolean
  /** Whether the popover is open. */
  isOpen: boolean
  /** An input-like field, a compact "Add …" button, or the value of a table cell. */
  appearance?: ComboboxAppearance
  /** A pick is being saved: shows a spinner and refuses to open, but keeps focus. */
  isSaving?: boolean
  /** The accessible name when no `<label>` points here. */
  label?: string
}

/** The button that opens a combobox. Receives Radix trigger props through `asChild`. */
export function ComboboxTrigger({
  text,
  isEmpty,
  isBlocked,
  isOpen,
  appearance = 'field',
  isSaving = false,
  label,
  className,
  ...props
}: ComboboxTriggerProps) {
  const isField = appearance === 'field'
  const isAction = appearance === 'action'
  const spinner = <Loader2 aria-hidden className="size-4 shrink-0 animate-spin motion-reduce:animate-none" />

  return (
    <Button
      type="button"
      variant={appearance === 'cell' ? 'ghost' : 'outline'}
      role={isField ? 'combobox' : undefined}
      aria-expanded={isOpen}
      aria-haspopup={isField ? 'listbox' : undefined}
      aria-label={label == null ? undefined : `${label}: ${text}`}
      aria-disabled={isBlocked || isSaving || undefined}
      aria-busy={isSaving || undefined}
      data-blocked={isBlocked || undefined}
      className={cn(triggerVariants({ appearance }), className)}
      {...props}
    >
      {isAction && (isSaving ? spinner : <Plus aria-hidden />)}
      <span className={cn('truncate', isEmpty && !isAction && 'text-muted-foreground')}>{text}</span>
      {!isAction && isSaving ? spinner : TRAILING_ICON[appearance]}
    </Button>
  )
}
