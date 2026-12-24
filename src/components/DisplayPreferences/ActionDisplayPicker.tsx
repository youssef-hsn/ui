import { Archive, Pencil } from 'lucide-react'
import { useId } from 'react'

import { ActionButton } from '@/components/RowActions/ActionButton'
import { cn } from '@/lib/utils'

import { type ActionDisplayLabels, DEFAULT_ACTION_DISPLAY_LABELS } from './actionDisplayLabels'
import { ACTION_DISPLAYS, type ActionDisplay } from './displayPreferences'

export interface ActionDisplayPickerProps {
  /** The selected display. */
  value: ActionDisplay
  /** Called with the newly selected display. */
  onChange: (value: ActionDisplay) => void
  /** Overrides for any user-facing string. */
  labels?: Partial<ActionDisplayLabels>
  /** Classes for the group. */
  className?: string
}

/** The account setting for how action buttons look. Each choice previews itself with real action buttons. */
export function ActionDisplayPicker({ value, onChange, labels: labelOverrides, className }: ActionDisplayPickerProps) {
  const labels = { ...DEFAULT_ACTION_DISPLAY_LABELS, ...labelOverrides }
  const baseID = useId()

  return (
    <fieldset className={cn('@container w-full min-w-0', className)}>
      <legend className="mb-2.5 font-medium text-sm">{labels.title}</legend>
      <div className="grid gap-2.5 @xl:grid-cols-3">
        {ACTION_DISPLAYS.map((display) => {
          const { name, description } = labels.options[display]
          const optionID = `${baseID}-${display}`
          return (
            <label
              key={display}
              htmlFor={optionID}
              className={cn(
                'grid cursor-pointer gap-3 rounded-lg border p-3 transition-colors duration-150 ease-out motion-reduce:transition-none has-[:focus-visible]:ring-[3px] has-[:focus-visible]:ring-ring/50',
                display === value ? 'border-primary bg-primary/5' : 'bg-card hover:bg-accent',
              )}
            >
              <span inert className="flex h-12 items-center justify-center gap-1 rounded-md border bg-background">
                <ActionButton action={{ id: 'edit', label: labels.sampleEdit, icon: Pencil }} display={display} />
                <ActionButton action={{ id: 'archive', label: labels.sampleArchive, icon: Archive }} display={display} />
              </span>
              <span className="flex items-start gap-2.5">
                <input
                  id={optionID}
                  type="radio"
                  name={baseID}
                  value={display}
                  checked={display === value}
                  onChange={() => onChange(display)}
                  aria-describedby={`${optionID}-description`}
                  aria-labelledby={`${optionID}-name`}
                  className="corner-round mt-0.5 size-4 shrink-0 accent-primary outline-none dark:scheme-dark"
                />
                <span className="grid gap-0.5">
                  <span id={`${optionID}-name`} className="font-medium text-sm">
                    {name}
                  </span>
                  <span id={`${optionID}-description`} className="text-muted-foreground text-xs">
                    {description}
                  </span>
                </span>
              </span>
            </label>
          )
        })}
      </div>
    </fieldset>
  )
}
