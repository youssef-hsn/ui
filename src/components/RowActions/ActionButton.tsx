import { LoaderCircle } from 'lucide-react'
import { cloneElement } from 'react'

import type { ActionDisplay } from '@/components/DisplayPreferences/displayPreferences'
import { useActionDisplay } from '@/components/DisplayPreferences/displayPreferencesContext'
import { HintTooltip } from '@/components/HintTooltip/HintTooltip'
import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils'

import type { RowAction } from './rowActionTypes'

export interface ActionButtonProps {
  /** What the button does and how it is named. */
  action: RowAction
  /** Overrides the person's preference for this button. */
  display?: ActionDisplay
  /** Classes for the button. */
  className?: string
}

/** One quiet action button that follows the display preference: icon and text, icon with a tooltip, or text alone. */
export function ActionButton({ action, display: displayOverride, className }: ActionButtonProps) {
  const display = useActionDisplay(displayOverride)
  const { label, link, onSelect, tone = 'default', disabledReason, isPending = false } = action
  const isIconOnly = display === 'icon'
  const isInert = isPending || disabledReason != null
  const isLink = link != null && !isInert
  const Icon = isPending ? LoaderCircle : action.icon

  const content = (
    <>
      {(display !== 'text' || isPending) && (
        <Icon aria-hidden className={cn(isPending && 'animate-spin motion-reduce:animate-none')} />
      )}
      {!isIconOnly && label}
    </>
  )

  return (
    <HintTooltip hint={disabledReason ?? (isIconOnly ? label : null)} opensOnPress={disabledReason != null}>
      <Button
        asChild={isLink}
        type={isLink ? undefined : 'button'}
        variant="ghost"
        size={isIconOnly ? 'icon-sm' : 'sm'}
        aria-label={isIconOnly ? label : undefined}
        aria-disabled={isInert || undefined}
        aria-busy={isPending || undefined}
        onClick={isInert ? undefined : onSelect}
        className={cn(
          'text-muted-foreground aria-disabled:cursor-not-allowed aria-disabled:opacity-50',
          !isIconOnly && 'px-2.5',
          tone === 'danger' &&
            !isInert &&
            'hover:bg-destructive/10 hover:text-destructive focus-visible:text-destructive dark:hover:bg-destructive/10',
          className,
        )}
      >
        {isLink ? cloneElement(link, {}, content) : content}
      </Button>
    </HintTooltip>
  )
}
