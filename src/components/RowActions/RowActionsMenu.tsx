import { LoaderCircle, MoreHorizontal } from 'lucide-react'
import { cloneElement, Fragment } from 'react'

import { Button } from '@/components/ui/button'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/ui/tooltip'
import { cn } from '@/lib/utils'

import type { RowAction } from './rowActionTypes'

function MenuAction({ action }: { action: RowAction }) {
  const { label, link, onSelect, tone, disabledReason, isPending = false } = action
  const isInert = isPending || disabledReason != null
  const isLink = link != null && !isInert
  const Icon = isPending ? LoaderCircle : action.icon

  const content = (
    <>
      <Icon aria-hidden className={cn(isInert && 'opacity-50', isPending && 'animate-spin motion-reduce:animate-none')} />
      <span className="grid">
        <span className={cn(isInert && 'opacity-50')}>{label}</span>
        {disabledReason != null && <span className="text-foreground/80 text-xs">{disabledReason}</span>}
      </span>
    </>
  )

  return (
    <DropdownMenuItem
      asChild={isLink}
      variant={tone === 'danger' ? 'destructive' : 'default'}
      aria-disabled={isInert || undefined}
      onSelect={(event) => {
        if (isInert) event.preventDefault()
        else onSelect?.()
      }}
      className="min-h-9 cursor-pointer aria-disabled:cursor-not-allowed dark:data-[variant=destructive]:focus:bg-destructive/10"
    >
      {isLink ? cloneElement(link, {}, content) : content}
    </DropdownMenuItem>
  )
}

/** The "more" menu that holds actions which do not fit inline. Always shows icons and text. */
export function RowActionsMenu({ actions, label }: { actions: readonly RowAction[]; label: string }) {
  return (
    <DropdownMenu>
      <Tooltip>
        <TooltipTrigger asChild>
          <DropdownMenuTrigger asChild>
            <Button type="button" variant="ghost" size="icon-sm" aria-label={label} className="text-muted-foreground">
              <MoreHorizontal aria-hidden />
            </Button>
          </DropdownMenuTrigger>
        </TooltipTrigger>
        <TooltipContent>{label}</TooltipContent>
      </Tooltip>
      <DropdownMenuContent align="end" className="min-w-44 max-w-72">
        {actions.map((action, index) => (
          <Fragment key={action.id}>
            {action.startsGroup && index > 0 && <DropdownMenuSeparator />}
            <MenuAction action={action} />
          </Fragment>
        ))}
      </DropdownMenuContent>
    </DropdownMenu>
  )
}
