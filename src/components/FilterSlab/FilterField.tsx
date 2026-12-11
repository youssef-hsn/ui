import { X } from 'lucide-react'
import { useId } from 'react'

import type { ComboboxOption, ComboboxSource } from '@/components/Combobox/comboboxTypes'
import { LocalCombobox } from '@/components/Combobox/LocalCombobox'
import { RemoteCombobox } from '@/components/Combobox/RemoteCombobox'
import { Button } from '@/components/ui/button'
import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/ui/tooltip'

import type { FilterDefinition, FilterOptionsState, FilterValues } from './filterDefinition'
import type { FilterSlabLabels } from './filterSlabLabels'

export interface FilterFieldProps<V extends FilterValues> {
  /** The filter to render. */
  definition: FilterDefinition<V>
  /** Every current filter value, for options that depend on other filters. */
  values: V
  /** Called with this filter's new value; `undefined` means "all". */
  onValueChange: (value: string | undefined) => void
  /** Copy for the "all" row and the clear button. */
  labels: FilterSlabLabels
}

function FieldLabel({ htmlFor, children }: { htmlFor: string; children: string }) {
  return (
    <label htmlFor={htmlFor} className="font-medium text-sm">
      {children}
    </label>
  )
}

function RemoteFilterField<V extends FilterValues>({
  definition,
  source,
  values,
  onValueChange,
  labels,
}: FilterFieldProps<V> & { source: ComboboxSource<ComboboxOption> }) {
  const id = useId()
  const value = values[definition.key]
  const isLockedWithValue = source.enabled === false && Boolean(value)

  return (
    <div className="grid gap-2">
      <FieldLabel htmlFor={id}>{definition.label}</FieldLabel>
      <div className="flex items-center gap-1">
        <RemoteCombobox
          id={id}
          source={source}
          value={value}
          allOption={{ label: labels.all }}
          onSelect={(option) => onValueChange(option?.value)}
          className="flex-1"
        />
        {isLockedWithValue && (
          <Tooltip>
            <TooltipTrigger asChild>
              <Button
                type="button"
                variant="ghost"
                size="icon"
                aria-label={labels.clearField(definition.label)}
                onClick={() => onValueChange(undefined)}
              >
                <X aria-hidden />
              </Button>
            </TooltipTrigger>
            <TooltipContent>{labels.clearField(definition.label)}</TooltipContent>
          </Tooltip>
        )}
      </div>
    </div>
  )
}

function LocalFilterField<V extends FilterValues>({
  definition,
  useOptions,
  values,
  onValueChange,
  labels,
}: FilterFieldProps<V> & { useOptions: (values: V) => FilterOptionsState }) {
  const id = useId()
  const { options, isLoading } = useOptions(values)

  return (
    <div className="grid gap-2">
      <FieldLabel htmlFor={id}>{definition.label}</FieldLabel>
      <LocalCombobox
        id={id}
        options={options}
        value={values[definition.key]}
        allOption={{ label: labels.all }}
        disabled={isLoading}
        onSelect={(option) => onValueChange(option?.value)}
      />
    </div>
  )
}

/** One labelled filter field, rendered by binding kind so each options hook is called unconditionally. */
export function FilterField<V extends FilterValues>(props: FilterFieldProps<V>) {
  const { binding } = props.definition
  if (binding.kind === 'remote') return <RemoteFilterField {...props} source={binding.source(props.values)} />
  return <LocalFilterField {...props} useOptions={binding.useOptions} />
}
