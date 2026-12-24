import { useId } from 'react'

import { cn } from '@/lib/utils'

import { CheckboxBox } from './CheckboxBox'

export interface CheckboxToggleProps {
  /** What turning it on shows, such as "Only my orders". */
  label: string
  /** Whether it is on. */
  checked: boolean
  /** Called with the next value. */
  onCheckedChange: (checked: boolean) => void
  /** Prevents changes. */
  disabled?: boolean
  /** Classes for the control. */
  className?: string
}

/** A checkbox in an input-height box, so a yes/no filter lines up with the search and selects beside it. */
export function CheckboxToggle({ label, checked, onCheckedChange, disabled = false, className }: CheckboxToggleProps) {
  const id = useId()
  return (
    <label
      htmlFor={id}
      className={cn(
        'inline-flex h-9 max-w-full items-center gap-2 rounded-md border bg-card px-3 text-sm shadow-xs transition-colors duration-150 ease-out has-data-[state=checked]:border-primary/50 has-data-[state=checked]:bg-primary/10 has-[:focus-visible]:border-ring has-[:focus-visible]:ring-[3px] has-[:focus-visible]:ring-ring/50 motion-reduce:transition-none',
        disabled ? 'cursor-not-allowed text-muted-foreground' : 'cursor-pointer not-has-data-[state=checked]:hover:bg-accent',
        className,
      )}
    >
      <CheckboxBox
        id={id}
        checked={checked}
        onCheckedChange={(next) => onCheckedChange(next === true)}
        disabled={disabled}
        className="focus-visible:ring-0"
      />
      <span className="truncate">{label}</span>
    </label>
  )
}
