import { Check } from 'lucide-react'

import { Badge } from '@/components/ui/badge'
import { CommandItem } from '@/components/ui/command'
import { cn } from '@/lib/utils'

import type { ComboboxOption } from './comboboxTypes'

export interface ComboboxOptionRowProps {
  /** The option this row renders. */
  option: ComboboxOption
  /** Shows the check mark. */
  isPicked: boolean
  /** Called when the row is chosen by click or keyboard. */
  onPick: (option: ComboboxOption) => void
}

/** One option: a check mark, the label, an optional mono code badge, an optional description line, and the reason when it cannot be picked. */
export function ComboboxOptionRow({ option, isPicked, onPick }: ComboboxOptionRowProps) {
  return (
    <CommandItem
      value={option.value}
      disabled={option.disabledReason != null}
      onSelect={() => onPick(option)}
      className="data-[disabled=true]:text-muted-foreground data-[disabled=true]:opacity-100"
    >
      <Check aria-hidden className={cn('size-4', isPicked ? 'opacity-100' : 'opacity-0')} />
      <span className="grid min-w-0 flex-1 gap-0.5">
        <span className="flex min-w-0 items-center gap-2">
          <span className="truncate">{option.label}</span>
          {option.code != null && (
            <Badge
              variant="outline"
              className="px-1.5 py-0 font-mono text-[0.6875rem] text-muted-foreground tabular-nums leading-4"
            >
              {option.code}
            </Badge>
          )}
        </span>
        {option.description != null && (
          <span className="truncate text-muted-foreground text-xs">{option.description}</span>
        )}
      </span>
      {option.disabledReason != null && (
        <span className="shrink-0 text-muted-foreground text-xs">{option.disabledReason}</span>
      )}
    </CommandItem>
  )
}
