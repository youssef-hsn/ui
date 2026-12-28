import { Lock } from 'lucide-react'
import { Popover as PopoverPrimitive } from 'radix-ui'
import { useId } from 'react'

import type { ComboboxOption, ComboboxSource } from '@/components/Combobox/comboboxTypes'
import { LocalCombobox } from '@/components/Combobox/LocalCombobox'
import { RemoteCombobox } from '@/components/Combobox/RemoteCombobox'
import { HintTooltip } from '@/components/HintTooltip/HintTooltip'
import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils'

import { CellFailurePanel } from './CellFailurePanel'
import { DEFAULT_EDITABLE_CELL_LABELS, type EditableCellLabels } from './editableCellLabels'
import { useCellSave } from './useCellSave'

export interface EditableCellProps<T> {
  /** Names the cell for screen readers, including the row, such as "Warehouse for order SO-1042". The current value is added to it. */
  label: string
  /** The current value. The caller's data already holds a new pick by the time `onSave` resolves. */
  value?: string
  /** The text for `value`. Needed with a server source, which cannot look it up. Keep it in step with `value`. */
  valueLabel?: string
  /** What the cell can be set to: a bounded list, or a server source for anything that grows. */
  choices: ComboboxOption[] | ComboboxSource<T>
  /** Saves a pick. Resolve once the caller's data holds it; reject with a human message to put the old value back. Leave it out and the cell is plain text. */
  onSave?: (option: ComboboxOption) => Promise<void>
  /** Says why the value cannot change right now. The chevron becomes a lock, and the cell stays focusable so the reason can be read. */
  disabledReason?: string
  /** Overrides for any user-facing string. */
  labels?: Partial<EditableCellLabels>
  /** Classes for the cell. */
  className?: string
}

/** A table value you change where you read it: it shows as text, opens its choices on press, saves the pick, and says so or says what went wrong. */
export function EditableCell<T>({
  label,
  value,
  valueLabel,
  choices,
  onSave,
  disabledReason,
  labels: labelOverrides,
  className,
}: EditableCellProps<T>) {
  const labels = { ...DEFAULT_EDITABLE_CELL_LABELS, ...labelOverrides }
  const triggerId = useId()
  const { shownValue, isSaving, failure, isSaved, save, retry, dismissFailure } = useCellSave({ value, onSave })
  const localLabel = Array.isArray(choices) ? choices.find((option) => option.value === value)?.label : undefined
  const text = localLabel ?? valueLabel
  const shownText = text ?? labels.notSet
  const textTone = text == null && 'text-muted-foreground'

  if (onSave == null) {
    return (
      <div className={cn('flex h-8 min-w-0 items-center text-sm', className)}>
        <span className={cn('truncate', textTone)}>{shownText}</span>
      </div>
    )
  }

  if (disabledReason != null) {
    return (
      <div className={cn('grid min-w-0 grid-cols-[minmax(0,1fr)]', className)}>
        <HintTooltip hint={disabledReason} opensOnPress>
          <Button
            type="button"
            variant="ghost"
            aria-disabled
            aria-label={`${label}: ${shownText}`}
            className="-ms-2.5 h-8 max-w-full justify-self-start gap-1.5 px-2.5 font-normal has-[>svg]:px-2.5 hover:cursor-not-allowed hover:bg-transparent hover:text-foreground dark:hover:bg-transparent"
          >
            <span className={cn('truncate', textTone)}>{shownText}</span>
            <Lock aria-hidden className="size-3.5 shrink-0 text-muted-foreground" />
          </Button>
        </HintTooltip>
      </div>
    )
  }

  const focusTrigger = () => document.getElementById(triggerId)?.focus()
  const comboboxProps = {
    value: shownValue,
    appearance: 'cell',
    triggerLabel: label,
    isSaving,
    placeholder: labels.notSet,
    id: triggerId,
    onSelect: (option: ComboboxOption | undefined) => {
      if (option != null) void save(option)
    },
  } as const

  return (
    <PopoverPrimitive.Root open={failure != null} onOpenChange={(next) => !next && dismissFailure()}>
      <PopoverPrimitive.Anchor asChild>
        <div className={cn('grid min-w-0', className)}>
          {Array.isArray(choices) ? (
            <LocalCombobox {...comboboxProps} options={choices} />
          ) : (
            <RemoteCombobox
              {...comboboxProps}
              source={choices}
              initialOptions={value != null && valueLabel != null ? [{ value, label: valueLabel }] : []}
            />
          )}
          <p role="status" className="sr-only">
            {isSaved ? labels.saved(label) : ''}
          </p>
        </div>
      </PopoverPrimitive.Anchor>
      {failure != null && (
        <CellFailurePanel
          title={labels.notSaved(label)}
          message={failure.message}
          retryLabel={labels.retry}
          keepLabel={labels.keep(text)}
          onRetry={() => {
            retry()
            focusTrigger()
          }}
          onKeep={() => {
            dismissFailure()
            focusTrigger()
          }}
        />
      )}
    </PopoverPrimitive.Root>
  )
}
