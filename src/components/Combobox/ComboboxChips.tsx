import { X } from 'lucide-react'

import { Badge } from '@/components/ui/badge'
import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/ui/tooltip'

import type { ComboboxOption } from './comboboxTypes'

export interface ComboboxChipsProps {
  /** The picked options, in the order they were picked. */
  options: ComboboxOption[]
  /** Called with the option whose remove button was pressed. */
  onRemove: (option: ComboboxOption) => void
  /** Accessible name and tooltip of each remove button. */
  removeLabel: (item: string) => string
  /** Disables every remove button. */
  disabled?: boolean
}

/** Removable chips for a multiple-selection combobox. */
export function ComboboxChips({ options, onRemove, removeLabel, disabled = false }: ComboboxChipsProps) {
  if (options.length === 0) return null
  return (
    <ul className="flex flex-wrap gap-1.5">
      {options.map((option) => (
        <li key={option.value}>
          <Badge variant="secondary" className="h-7 gap-1 ps-2.5 pe-1">
            <span className="text-xs">{option.label}</span>
            <Tooltip>
              <TooltipTrigger asChild>
                <button
                  type="button"
                  disabled={disabled}
                  aria-label={removeLabel(option.label)}
                  onClick={() => onRemove(option)}
                  className="relative grid size-5 place-items-center rounded-full text-muted-foreground outline-none transition-colors duration-150 ease-out after:absolute after:-inset-1.5 hover:bg-muted hover:text-foreground focus-visible:ring-[3px] focus-visible:ring-ring/50 disabled:pointer-events-none disabled:opacity-50"
                >
                  <X aria-hidden className="size-3" />
                </button>
              </TooltipTrigger>
              <TooltipContent>{removeLabel(option.label)}</TooltipContent>
            </Tooltip>
          </Badge>
        </li>
      ))}
    </ul>
  )
}
