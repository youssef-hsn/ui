import { Minus, X } from 'lucide-react'

import { Button } from '@/components/ui/button'
import { DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/ui/tooltip'

import type { DraftLabels } from './draftLabels'
import type { DraftMeta } from './draftStack'

export interface DraftHeaderProps {
  /** The active draft's title and description. */
  meta?: DraftMeta
  /** Hides the stack, keeping every draft. */
  onMinimize: () => void
  /** Discards the active draft. */
  onClose: () => void
  /** Copy for the title fallback and the two buttons. */
  labels: DraftLabels
}

function HeaderButton({ label, onClick, icon }: { label: string; onClick: () => void; icon: React.ReactNode }) {
  return (
    <Tooltip>
      <TooltipTrigger asChild>
        <Button type="button" variant="ghost" size="icon-sm" aria-label={label} onClick={onClick}>
          {icon}
        </Button>
      </TooltipTrigger>
      <TooltipContent>{label}</TooltipContent>
    </Tooltip>
  )
}

/** The draft dialog's header: title, description, and minimize and close buttons at the inline end. */
export function DraftHeader({ meta, onMinimize, onClose, labels }: DraftHeaderProps) {
  return (
    <DialogHeader className="relative pe-20 sm:text-start">
      <DialogTitle>{meta?.title ?? labels.untitled}</DialogTitle>
      {meta?.description != null && <DialogDescription>{meta.description}</DialogDescription>}
      <div className="-top-2 absolute end-0 flex gap-1">
        <HeaderButton label={labels.minimize} onClick={onMinimize} icon={<Minus aria-hidden />} />
        <HeaderButton label={labels.close} onClick={onClose} icon={<X aria-hidden />} />
      </div>
    </DialogHeader>
  )
}
