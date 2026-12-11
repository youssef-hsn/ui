import { ChevronRight } from 'lucide-react'
import { Fragment } from 'react'

import { Button } from '@/components/ui/button'
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '@/components/ui/dropdown-menu'

import { lineageOf } from '../draftStack'
import type { DraftBarProps } from './draftBarTypes'

/** A pill above the card showing how the active draft was reached; unrelated drafts wait in a "+N" menu. */
export function BreadcrumbDraftBar({ drafts, activeID, onActivate, labels }: DraftBarProps) {
  const lineage = activeID != null ? lineageOf({ drafts, activeID, isMinimized: false }, activeID) : []
  const lineageIDs = new Set(lineage.map((draft) => draft.id))
  const others = drafts.filter((draft) => !lineageIDs.has(draft.id))
  const titleOf = (draft: (typeof drafts)[number]) => draft.meta?.title ?? labels.untitled

  return (
    <nav
      aria-label={labels.bar}
      className="absolute inset-x-0 bottom-full mb-3 flex justify-center fade-in-0 slide-in-from-bottom-1 animate-in duration-200 ease-out motion-reduce:animate-none"
    >
      <ol className="flex max-w-full items-center gap-1 overflow-x-auto rounded-full border bg-card px-1.5 py-1 shadow-sm">
        {lineage.map((draft, index) => {
          const isActive = draft.id === activeID
          return (
            <Fragment key={draft.id}>
              {index > 0 && <ChevronRight aria-hidden className="size-4 shrink-0 text-muted-foreground rtl:rotate-180" />}
              <li className="shrink-0">
                {isActive ? (
                  <span aria-current="page" className="block max-w-44 truncate px-3 font-medium text-sm">
                    {titleOf(draft)}
                  </span>
                ) : (
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    className="h-8 max-w-44 rounded-full"
                    onClick={() => onActivate(draft.id)}
                  >
                    <span className="truncate">{titleOf(draft)}</span>
                  </Button>
                )}
              </li>
            </Fragment>
          )
        })}
        {others.length > 0 && (
          <li className="shrink-0 border-s ps-1">
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button type="button" variant="ghost" size="sm" className="h-8 rounded-full text-muted-foreground" aria-label={labels.more(others.length)}>
                  +{others.length.toLocaleString()}
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end">
                {others.map((draft) => (
                  <DropdownMenuItem key={draft.id} onSelect={() => onActivate(draft.id)}>
                    <span className="grid">
                      <span>{titleOf(draft)}</span>
                      {draft.summary != null && <span className="text-muted-foreground text-xs">{draft.summary}</span>}
                    </span>
                  </DropdownMenuItem>
                ))}
              </DropdownMenuContent>
            </DropdownMenu>
          </li>
        )}
      </ol>
    </nav>
  )
}
