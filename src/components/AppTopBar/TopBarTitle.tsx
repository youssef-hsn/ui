import { Info } from 'lucide-react'

import { Button } from '@/components/ui/button'
import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/ui/tooltip'

import type { AppTopBarLabels } from './appTopBarLabels'

export interface TopBarTitleProps {
  /** The page title. */
  title: string
  /** The description, when there is one. */
  subtitle?: string
  /** The description element's id, for `aria-controls`. */
  subtitleID: string
  /** Whether the description is showing. */
  isExpanded: boolean
  /** Shows or hides the description. */
  onToggle: () => void
  /** Copy for the info button and its tooltip. */
  labels: AppTopBarLabels
}

/** The page title with an info button that reveals the description; while collapsed, its tooltip previews it. */
export function TopBarTitle({ title, subtitle, subtitleID, isExpanded, onToggle, labels }: TopBarTitleProps) {
  return (
    <div className="flex min-w-0 items-center gap-1">
      <h1 className="truncate font-semibold text-base sm:text-lg">{title}</h1>
      {subtitle != null && (
        <Tooltip>
          <TooltipTrigger asChild>
            <Button
              type="button"
              variant="ghost"
              size="icon-sm"
              aria-label={isExpanded ? labels.collapse : labels.expand}
              aria-expanded={isExpanded}
              aria-controls={subtitleID}
              onClick={onToggle}
              className="text-muted-foreground"
            >
              <Info aria-hidden />
            </Button>
          </TooltipTrigger>
          <TooltipContent className="max-w-xs">
            {isExpanded ? (
              labels.collapse
            ) : (
              <>
                <span className="block">{subtitle}</span>
                <span className="block opacity-80">{labels.expandHint}</span>
              </>
            )}
          </TooltipContent>
        </Tooltip>
      )}
    </div>
  )
}
