import type { CSSProperties } from 'react'

import { Button } from '@/components/ui/button'
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '@/components/ui/dropdown-menu'

import type { DraftBarProps } from './draftBarTypes'

const VISIBLE_SLIVERS = 3
const SLIVER_REM = 1.75
const INSET_STEP_REM = 0.75
const OPACITY_STEP = 0.15

/** Paused drafts as card slivers stacked above the active card, nearest widest; the rest in a "+N" menu. */
export function LayersDraftBar({ drafts, activeID, onActivate, labels }: DraftBarProps) {
  const paused = drafts.filter((draft) => draft.id !== activeID)
  const slivers = paused.slice(0, VISIBLE_SLIVERS)
  const hidden = paused.slice(VISIBLE_SLIVERS)
  const titleOf = (draft: (typeof drafts)[number]) => draft.meta?.title ?? labels.untitled

  return (
    <nav aria-label={labels.bar} className="contents">
      <ol>
        {slivers.map((draft, index) => {
          const isFarthest = index === slivers.length - 1
          const style = {
            bottom: `calc(100% + ${index * SLIVER_REM}rem)`,
            insetInline: `${(index + 1) * INSET_STEP_REM}rem`,
            opacity: 1 - OPACITY_STEP * index,
            zIndex: -1 - index,
          } satisfies CSSProperties
          return (
            <li
              key={draft.id}
              style={style}
              className="absolute flex h-7 items-center rounded-t-xl border border-b-0 bg-card text-xs shadow-sm transition-[translate,opacity] duration-200 ease-out fade-in-0 slide-in-from-bottom-1 animate-in motion-reduce:animate-none motion-reduce:transition-none"
            >
              <button
                type="button"
                onClick={() => onActivate(draft.id)}
                className="h-full min-w-0 flex-1 truncate rounded-t-xl px-3 text-start font-medium outline-none hover:bg-accent focus-visible:ring-[3px] focus-visible:ring-ring/50"
              >
                {titleOf(draft)}
              </button>
              {isFarthest && hidden.length > 0 && (
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Button type="button" variant="ghost" size="sm" className="me-1 h-6 px-2 text-xs" aria-label={labels.more(hidden.length)}>
                      +{hidden.length.toLocaleString()}
                    </Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="end">
                    {hidden.map((item) => (
                      <DropdownMenuItem key={item.id} onSelect={() => onActivate(item.id)}>
                        {titleOf(item)}
                      </DropdownMenuItem>
                    ))}
                  </DropdownMenuContent>
                </DropdownMenu>
              )}
            </li>
          )
        })}
      </ol>
    </nav>
  )
}
