import { X } from 'lucide-react'

import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/ui/tooltip'
import { cn } from '@/lib/utils'

import type { DraftBarProps } from './draftBarTypes'

/** Folder tabs fused to the card's top edge, oldest first. Every tab can be closed. */
export function TabsDraftBar({ drafts, activeID, onActivate, onClose, labels }: DraftBarProps) {
  const oldestFirst = [...drafts].reverse()
  return (
    <nav aria-label={labels.bar} className="contents">
      <ol className="-mb-px absolute start-4 end-4 bottom-full flex items-end gap-1 overflow-x-auto fade-in-0 slide-in-from-bottom-1 animate-in duration-200 ease-out motion-reduce:animate-none">
        {oldestFirst.map((draft) => {
          const title = draft.meta?.title ?? labels.untitled
          const isActive = draft.id === activeID
          return (
            <li
              key={draft.id}
              className={cn(
                'group flex shrink-0 items-center gap-0.5 rounded-t-lg border border-b-0 pe-1.5',
                isActive ? 'bg-background text-foreground' : 'border-transparent bg-muted text-muted-foreground',
              )}
            >
              <Tooltip>
                <TooltipTrigger asChild>
                  <button
                    type="button"
                    aria-current={isActive ? 'true' : undefined}
                    onClick={() => onActivate(draft.id)}
                    className="h-9 max-w-44 truncate rounded-t-lg ps-3 pe-1 font-medium text-sm outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50"
                  >
                    {title}
                  </button>
                </TooltipTrigger>
                <TooltipContent>
                  <span className="font-medium">{title}</span>
                  {draft.summary != null && <span className="block opacity-80">{draft.summary}</span>}
                </TooltipContent>
              </Tooltip>
              <Tooltip>
                <TooltipTrigger asChild>
                  <button
                    type="button"
                    aria-label={labels.closeItem(title)}
                    onClick={() => onClose(draft.id)}
                    className={cn(
                      'relative grid size-6 place-items-center rounded-md outline-none transition-opacity duration-150 ease-out after:absolute after:-inset-1 hover:bg-accent hover:text-accent-foreground focus-visible:opacity-100 focus-visible:ring-[3px] focus-visible:ring-ring/50 motion-reduce:transition-none',
                      !isActive && 'opacity-0 group-hover:opacity-100',
                    )}
                  >
                    <X aria-hidden className="size-3.5" />
                  </button>
                </TooltipTrigger>
                <TooltipContent>{labels.closeItem(title)}</TooltipContent>
              </Tooltip>
            </li>
          )
        })}
      </ol>
    </nav>
  )
}
