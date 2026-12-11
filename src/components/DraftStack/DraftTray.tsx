import { Check, FilePen } from 'lucide-react'
import type { ComponentProps } from 'react'

import { Button } from '@/components/ui/button'
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '@/components/ui/dropdown-menu'
import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/ui/tooltip'
import { cn } from '@/lib/utils'

import { DEFAULT_DRAFT_LABELS, type DraftLabels } from './draftLabels'
import { useActiveDraftID, useDraftActions, useDrafts } from './draftStackContext'

const PREVIEW_TITLES = 3

export interface DraftTrayProps {
  /** `button` resumes the stack on click; `menu` lists drafts and resumes the one picked. */
  variant?: 'button' | 'menu'
  /** Overrides for any user-facing string. */
  labels?: Partial<DraftLabels>
  /** Classes for the trigger button. */
  className?: string
}

function TrayButton({ count, className, ...props }: ComponentProps<typeof Button> & { count: number }) {
  return (
    <Button type="button" variant="ghost" size="icon" className={cn('relative', className)} {...props}>
      <FilePen aria-hidden />
      <span
        key={count}
        aria-hidden
        className="-end-0.5 -top-0.5 absolute min-w-4 rounded-full bg-primary px-1 font-semibold text-[10px] text-primary-foreground tabular-nums leading-4 zoom-in-95 animate-in duration-200 motion-reduce:animate-none"
      >
        {count.toLocaleString()}
      </span>
    </Button>
  )
}

/** An app-header button back into minimized drafts, with a count badge. Renders nothing when no draft is open. */
export function DraftTray({ variant = 'button', labels: labelOverrides, className }: DraftTrayProps) {
  const labels = { ...DEFAULT_DRAFT_LABELS, ...labelOverrides }
  const drafts = useDrafts()
  const activeID = useActiveDraftID()
  const actions = useDraftActions()
  const count = drafts.length
  if (count === 0) return null

  const label = labels.tray(count)
  const titleOf = (draft: (typeof drafts)[number]) => draft.meta?.title ?? labels.untitled

  if (variant === 'button') {
    return (
      <Tooltip>
        <TooltipTrigger asChild>
          <TrayButton count={count} aria-label={label} onClick={actions.restore} className={className} />
        </TooltipTrigger>
        <TooltipContent>
          <span className="font-medium">{label}</span>
          {drafts.slice(0, PREVIEW_TITLES).map((draft) => (
            <span key={draft.id} className="block opacity-80">
              {titleOf(draft)}
            </span>
          ))}
        </TooltipContent>
      </Tooltip>
    )
  }

  return (
    <DropdownMenu>
      <Tooltip>
        <TooltipTrigger asChild>
          <DropdownMenuTrigger asChild>
            <TrayButton count={count} aria-label={label} className={className} />
          </DropdownMenuTrigger>
        </TooltipTrigger>
        <TooltipContent>{label}</TooltipContent>
      </Tooltip>
      <DropdownMenuContent align="end" aria-label={label} className="w-64">
        {drafts.map((draft, index) => (
          <DropdownMenuItem key={draft.id} onSelect={() => actions.activate(draft.id)} className="items-start">
            <Check aria-hidden className={cn('mt-0.5', draft.id === activeID ? 'opacity-100' : 'opacity-0')} />
            <span className="grid min-w-0">
              <span className="truncate">{labels.item(index + 1, titleOf(draft))}</span>
              {draft.summary != null && <span className="truncate text-muted-foreground text-xs">{draft.summary}</span>}
            </span>
          </DropdownMenuItem>
        ))}
      </DropdownMenuContent>
    </DropdownMenu>
  )
}
