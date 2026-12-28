import { X } from 'lucide-react'
import { cloneElement, type Ref } from 'react'

import { HintTooltip } from '@/components/HintTooltip/HintTooltip'
import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils'

import type { LinkedRecord } from './linkedRecordTypes'

const NAME_CLASS = 'wrap-anywhere rounded-sm font-medium'
const LINK_CLASS = cn(
  NAME_CLASS,
  'text-primary-deep underline-offset-4 outline-none hover:underline focus-visible:underline focus-visible:ring-[3px] focus-visible:ring-ring/50',
)

export interface LinkedRecordRowProps {
  /** The record this row shows. */
  record: LinkedRecord
  /** Tints the row for a moment, so a record that was just added can be found. */
  isLit?: boolean
  /** The remove button's name and tooltip, such as "Remove North depot". Leave it out and the row has no remove button. */
  removeLabel?: string
  /** Called when the remove button is pressed. Needs `removeLabel`. */
  onRemove?: () => void
  /** A ref to the remove button, for returning focus to it. */
  removeButtonRef?: Ref<HTMLButtonElement>
}

/** One linked record: its name as a link, a mono code, a muted description, and a remove button at the end. */
export function LinkedRecordRow({ record, isLit = false, removeLabel, onRemove, removeButtonRef }: LinkedRecordRowProps) {
  const { name, code, description, link } = record
  const linkProps = { className: LINK_CLASS }

  return (
    <li
      className={cn(
        'flex items-center gap-3 px-4 py-3 transition-colors duration-500 motion-reduce:transition-none',
        isLit ? 'bg-primary/10' : 'bg-transparent',
      )}
    >
      <div className="grid min-w-0 flex-1 gap-0.5">
        <div className="flex min-w-0 flex-wrap items-baseline gap-x-2">
          {link == null ? <span className={NAME_CLASS}>{name}</span> : cloneElement(link, linkProps, name)}
          {code != null && <span className="font-mono text-muted-foreground text-xs tabular-nums">{code}</span>}
        </div>
        {description != null && <p className="wrap-anywhere text-muted-foreground text-sm">{description}</p>}
      </div>
      {removeLabel != null && (
        <HintTooltip hint={removeLabel}>
          <Button
            ref={removeButtonRef}
            type="button"
            variant="ghost"
            size="icon-sm"
            aria-label={removeLabel}
            onClick={onRemove}
            className="text-muted-foreground hover:bg-destructive/10 hover:text-destructive focus-visible:text-destructive dark:hover:bg-destructive/10"
          >
            <X aria-hidden />
          </Button>
        </HintTooltip>
      )}
    </li>
  )
}
