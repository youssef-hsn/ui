import type { LucideIcon } from 'lucide-react'
import { useId } from 'react'

import { cn } from '@/lib/utils'

/** One view: its value, its label, and its icon. */
export type ViewOption<T extends string> = { value: T; label: string; icon: LucideIcon }

export interface ViewSwitcherProps<T extends string> {
  /** The group's accessible name, such as "View". */
  label: string
  /** The selected view. */
  value: T
  /** The views to switch between, in display order. */
  options: readonly ViewOption<T>[]
  /** Called with the newly selected view. */
  onChange: (value: T) => void
  /** Keeps every label visible instead of revealing on hover and focus. */
  showLabels?: boolean
}

/** A segmented toggle between views of the same data, built on native radios. Labels reveal on hover and focus. */
export function ViewSwitcher<T extends string>({ label, value, options, onChange, showLabels = false }: ViewSwitcherProps<T>) {
  const name = useId()
  if (options.length < 2) return null

  return (
    <fieldset className="inline-flex items-center gap-0.5 rounded-xl border bg-card p-0.5">
      <legend className="sr-only">{label}</legend>
      {options.map((option) => {
        const isSelected = option.value === value
        const Icon = option.icon
        return (
          <label
            key={option.value}
            className={cn(
              'group inline-flex h-9 min-w-9 cursor-pointer items-center justify-center rounded-lg px-2.5 font-medium text-sm transition-colors duration-150 ease-out has-[:focus-visible]:ring-[3px] has-[:focus-visible]:ring-ring/50',
              isSelected ? 'bg-accent text-accent-foreground' : 'text-muted-foreground hover:text-foreground',
            )}
          >
            <input
              type="radio"
              name={name}
              value={option.value}
              checked={isSelected}
              onChange={() => onChange(option.value)}
              className="sr-only"
            />
            <Icon aria-hidden className="size-4 shrink-0" />
            <span
              className={cn(
                'grid transition-[grid-template-columns] duration-200 ease-out motion-reduce:transition-none',
                showLabels ? 'grid-cols-[1fr]' : 'grid-cols-[0fr] group-hover:grid-cols-[1fr] group-has-[:focus-visible]:grid-cols-[1fr]',
              )}
            >
              <span className="min-w-0 overflow-hidden whitespace-nowrap">
                <span className="ps-1.5">{option.label}</span>
              </span>
            </span>
          </label>
        )
      })}
    </fieldset>
  )
}
