import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/ui/tooltip'
import { cn } from '@/lib/utils'

import type { DraftBarProps } from './draftBarTypes'

/** A segmented strip of numbered chips above the card. Chip 1 is the newest and sits at the inline start. */
export function NumberedDraftBar({ drafts, activeID, onActivate, labels }: DraftBarProps) {
  return (
    <nav
      aria-label={labels.bar}
      className="absolute inset-x-0 bottom-full mb-3 flex justify-center fade-in-0 slide-in-from-bottom-1 animate-in duration-200 ease-out motion-reduce:animate-none"
    >
      <ol className="flex gap-0.5 rounded-xl border bg-card p-1 shadow-sm">
        {drafts.map((draft, index) => {
          const position = index + 1
          const title = draft.meta?.title ?? labels.untitled
          const isActive = draft.id === activeID
          return (
            <li key={draft.id}>
              <Tooltip>
                <TooltipTrigger asChild>
                  <button
                    type="button"
                    aria-label={labels.item(position, title)}
                    aria-current={isActive ? 'true' : undefined}
                    onClick={() => onActivate(draft.id)}
                    className={cn(
                      'relative h-9 min-w-9 rounded-lg px-2.5 font-semibold text-sm tabular-nums outline-none transition-colors duration-150 ease-out focus-visible:ring-[3px] focus-visible:ring-ring/50',
                      isActive
                        ? 'text-primary after:absolute after:inset-x-2.5 after:bottom-1 after:h-0.5 after:rounded-full after:bg-primary'
                        : 'text-muted-foreground hover:bg-accent hover:text-accent-foreground',
                    )}
                  >
                    {position.toLocaleString()}
                  </button>
                </TooltipTrigger>
                <TooltipContent>
                  <span className="font-medium">{title}</span>
                  {draft.summary != null && <span className="block opacity-80">{draft.summary}</span>}
                </TooltipContent>
              </Tooltip>
            </li>
          )
        })}
      </ol>
    </nav>
  )
}
