import { type ReactElement, useState } from 'react'

import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/ui/tooltip'

export interface HintTooltipProps {
  /** The explanation. When missing, the control renders alone but stays the same element, so it keeps focus. */
  hint?: string | null
  /** Also opens on press. Use it when the control itself does nothing, so touch screens can read the reason. */
  opensOnPress?: boolean
  /** Checked before opening. Return `false` when the hint would repeat text that is already visible. */
  canOpen?: () => boolean
  /** One focusable control. */
  children: ReactElement
}

/** A tooltip that can come and go without disturbing its control, and that works on touch when the control is unavailable. */
export function HintTooltip({ hint, opensOnPress = false, canOpen, children }: HintTooltipProps) {
  const [isOpen, setIsOpen] = useState(false)
  return (
    <Tooltip open={hint != null && isOpen} onOpenChange={(next) => setIsOpen(next && (canOpen?.() ?? true))}>
      <TooltipTrigger
        asChild
        onClick={(event) => {
          if (!opensOnPress) return
          event.preventDefault()
          setIsOpen(true)
        }}
      >
        {children}
      </TooltipTrigger>
      <TooltipContent className="max-w-xs">{hint}</TooltipContent>
    </Tooltip>
  )
}
