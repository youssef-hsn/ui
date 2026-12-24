import { CircleAlert, CornerDownLeft, Loader2 } from 'lucide-react'
import { useEffect, useRef } from 'react'

import { cn } from '@/lib/utils'

import type { QuickOpenItem } from './quickOpenTypes'

export interface QuickOpenRowProps {
  /** DOM id, so the search box can point at the highlighted row. */
  id: string
  /** What the row shows. */
  item: QuickOpenItem
  /** Whether Enter would open this row. */
  isHighlighted: boolean
  /** Shows a spinner while the record is opening. */
  isOpening: boolean
  /** Why opening this record was refused. */
  refusal?: string
  /** Called when the pointer moves over the row. */
  onHighlight: () => void
  /** Called when the row is pressed. */
  onChoose: () => void
}

/** One result: a photo, initials or an icon, the name with an optional second line, and the verb at the end. The verb moves under the name when there is no room beside it, and a refusal takes a line of its own. */
export function QuickOpenRow({
  id,
  item,
  isHighlighted,
  isOpening,
  refusal,
  onHighlight,
  onChoose,
}: QuickOpenRowProps) {
  const rowRef = useRef<HTMLLIElement>(null)

  useEffect(() => {
    if (refusal != null) rowRef.current?.scrollIntoView({ block: 'nearest' })
  }, [refusal])

  return (
    <li
      ref={rowRef}
      id={id}
      role="option"
      aria-selected={isHighlighted}
      aria-busy={isOpening || undefined}
      onPointerMove={onHighlight}
      onClick={onChoose}
      className="group flex min-h-14 cursor-pointer flex-wrap items-center gap-x-3 gap-y-0.5 rounded-md px-3 py-1.5 aria-selected:bg-accent"
    >
      {item.icon != null && (
        <span
          aria-hidden
          className="grid size-10 shrink-0 place-items-center overflow-hidden rounded-full bg-accent font-semibold text-base text-primary-deep group-aria-selected:bg-background [&_img]:size-full [&_img]:object-cover [&_svg]:size-5"
        >
          {item.icon}
        </span>
      )}
      <span className="flex min-w-0 flex-1 flex-wrap items-center gap-x-3">
        <span className="grid min-w-0 grow basis-32 justify-items-start">
          <span dir="auto" className="wrap-anywhere max-w-full font-medium text-base">
            {item.label}
          </span>
          {item.description != null && (
            <span dir="auto" className="wrap-anywhere line-clamp-2 max-w-full text-muted-foreground text-sm">
              {item.description}
            </span>
          )}
        </span>
        <span className="flex max-w-full items-center gap-2 font-medium text-base text-primary-deep">
          {isOpening ? (
            <Loader2 aria-hidden className="size-4 shrink-0 animate-spin motion-reduce:animate-none" />
          ) : (
            <CornerDownLeft
              aria-hidden
              className={cn(
                'size-4 shrink-0 pointer-coarse:hidden rtl:-scale-x-100',
                !isHighlighted && 'invisible max-sm:hidden',
              )}
            />
          )}
          {item.actionLabel}
        </span>
      </span>
      {refusal != null && (
        <span className={cn('flex basis-full items-start gap-1.5 text-sm', item.icon != null && 'sm:ps-13')}>
          <CircleAlert aria-hidden className="mt-0.5 size-4 shrink-0 text-destructive" />
          <span dir="auto" className="wrap-anywhere text-pretty">
            {refusal}
          </span>
        </span>
      )}
    </li>
  )
}
