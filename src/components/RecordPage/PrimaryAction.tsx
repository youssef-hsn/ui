import { LoaderCircle } from 'lucide-react'
import { cloneElement } from 'react'

import { HintTooltip } from '@/components/HintTooltip/HintTooltip'
import type { RowAction } from '@/components/RowActions/rowActionTypes'
import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils'

/** The page's one filled button. Honors `link`, `disabledReason` and `isPending` the way `ActionButton` does. */
export function PrimaryAction({ action }: { action: RowAction }) {
  const { label, link, onSelect, disabledReason, isPending = false } = action
  const isInert = isPending || disabledReason != null
  const isLink = link != null && !isInert
  const Icon = isPending ? LoaderCircle : action.icon

  const content = (
    <>
      <Icon aria-hidden className={cn(isPending && 'animate-spin motion-reduce:animate-none')} />
      <span className="truncate">{label}</span>
    </>
  )

  return (
    <HintTooltip hint={disabledReason} opensOnPress={disabledReason != null}>
      <Button
        asChild={isLink}
        type={isLink ? undefined : 'button'}
        aria-disabled={isInert || undefined}
        aria-busy={isPending || undefined}
        onClick={isInert ? undefined : onSelect}
        className="min-w-0 shrink aria-disabled:cursor-not-allowed aria-disabled:opacity-50"
      >
        {isLink ? cloneElement(link, {}, content) : content}
      </Button>
    </HintTooltip>
  )
}
