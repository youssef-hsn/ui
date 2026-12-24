import { useId } from 'react'

import { Skeleton } from '@/components/ui/skeleton'
import { cn } from '@/lib/utils'

import { CheckboxBox } from './CheckboxBox'
import { toggleValue } from './toggleValue'

/** One choice: its value and its label. */
export type CheckboxPillOption = { value: string; label: string; disabled?: boolean }

/** Every user-facing string of the pills that is not an option's own label. */
export type CheckboxPillsLabels = { empty: string }

export const DEFAULT_CHECKBOX_PILLS_LABELS: CheckboxPillsLabels = { empty: 'Nothing to choose from' }

export interface CheckboxPillsProps {
  /** The group's name, such as "Delivery days". */
  label: string
  /** The choices, in display order. */
  options: readonly CheckboxPillOption[]
  /** The selected values. */
  value: readonly string[]
  /** Called with the next selection, in option order. */
  onChange: (value: string[]) => void
  /** Puts the group's name on the same line as the pills. */
  isInline?: boolean
  /** Shows placeholder pills while the options load. */
  isLoading?: boolean
  /** A specific problem to show and announce. */
  error?: string
  /** Overrides for any user-facing string. */
  labels?: Partial<CheckboxPillsLabels>
  /** Prevents changes to every pill. */
  disabled?: boolean
  /** Classes for the group. */
  className?: string
}

/** A short set of choices, all visible at once, any number selected. Each pill keeps its checkbox so "pick several" is obvious. */
export function CheckboxPills({
  label,
  options,
  value,
  onChange,
  isInline = false,
  isLoading = false,
  error,
  labels: labelOverrides,
  disabled = false,
  className,
}: CheckboxPillsProps) {
  const labels = { ...DEFAULT_CHECKBOX_PILLS_LABELS, ...labelOverrides }
  const id = useId()
  const labelID = `${id}-label`
  const errorID = `${id}-error`
  const optionValues = options.map((option) => option.value)

  return (
    <div
      role="group"
      aria-labelledby={labelID}
      aria-describedby={error != null ? errorID : undefined}
      aria-busy={isLoading || undefined}
      className={cn('grid gap-2', isInline && 'flex flex-wrap items-center gap-x-4', className)}
    >
      <span id={labelID} className="font-medium text-sm">
        {label}
      </span>
      <div className="flex flex-wrap gap-2">
        {isLoading && ['w-24', 'w-28', 'w-20'].map((width) => <Skeleton key={width} className={cn('h-9 rounded-full', width)} />)}
        {!isLoading && options.length === 0 && <p className="text-muted-foreground text-sm">{labels.empty}</p>}
        {!isLoading &&
          options.map((option) => {
            const optionID = `${id}-${option.value}`
            const isDisabled = disabled || option.disabled === true
            return (
              <label
                key={option.value}
                htmlFor={optionID}
                className={cn(
                  'inline-flex min-h-9 items-center gap-2 rounded-full border bg-card px-3 text-sm transition-colors duration-150 ease-out has-data-[state=checked]:border-primary has-data-[state=checked]:bg-primary/10 has-[:focus-visible]:ring-[3px] has-[:focus-visible]:ring-ring/50 motion-reduce:transition-none',
                  isDisabled ? 'cursor-not-allowed text-muted-foreground' : 'cursor-pointer not-has-data-[state=checked]:hover:bg-accent',
                )}
              >
                <CheckboxBox
                  id={optionID}
                  checked={value.includes(option.value)}
                  onCheckedChange={(next) => onChange(toggleValue(value, option.value, next === true, optionValues))}
                  disabled={isDisabled}
                  aria-invalid={error != null || undefined}
                  className="focus-visible:ring-0"
                />
                {option.label}
              </label>
            )
          })}
      </div>
      {error != null && (
        <p id={errorID} role="alert" className="text-destructive text-sm">
          {error}
        </p>
      )}
    </div>
  )
}
