import { useId } from 'react'

import { cn } from '@/lib/utils'

import { CheckboxBox } from './CheckboxBox'

export interface CheckboxFieldProps {
  /** What ticking the box means, phrased as a statement. Pressing it toggles the box. */
  label: string
  /** Whether the box is ticked. `indeterminate` shows a dash, for a "select all" with only some selected. */
  checked: boolean | 'indeterminate'
  /** Called with the next value. Pressing a mixed box ticks it. */
  onCheckedChange: (checked: boolean) => void
  /** A quiet line under the label. */
  description?: string
  /** A specific problem to show and announce. */
  error?: string
  /** Prevents changes. */
  disabled?: boolean
  /** The form field name, for native form submission. */
  name?: string
  /** Classes for the field. */
  className?: string
}

/** A single yes/no choice: a checkbox, its label, and an optional hint and error, all wired together. */
export function CheckboxField({
  label,
  checked,
  onCheckedChange,
  description,
  error,
  disabled = false,
  name,
  className,
}: CheckboxFieldProps) {
  const id = useId()
  const descriptionID = `${id}-description`
  const errorID = `${id}-error`
  const describedBy = [description != null && descriptionID, error != null && errorID].filter(Boolean).join(' ')

  return (
    <div className={cn('grid justify-items-start', className)}>
      <label
        htmlFor={id}
        className={cn('flex min-h-9 items-start gap-2.5 py-2 text-sm', disabled ? 'cursor-not-allowed text-muted-foreground' : 'cursor-pointer')}
      >
        <CheckboxBox
          id={id}
          name={name}
          checked={checked}
          onCheckedChange={(next) => onCheckedChange(next === true)}
          disabled={disabled}
          aria-invalid={error != null || undefined}
          aria-describedby={describedBy || undefined}
          className="mt-0.5"
        />
        {label}
      </label>
      {description != null && (
        <p id={descriptionID} className="-mt-1.5 ps-6.5 text-muted-foreground text-sm">
          {description}
        </p>
      )}
      {error != null && (
        <p id={errorID} role="alert" className={cn('ps-6.5 text-destructive text-sm', description == null && '-mt-1.5')}>
          {error}
        </p>
      )}
    </div>
  )
}
