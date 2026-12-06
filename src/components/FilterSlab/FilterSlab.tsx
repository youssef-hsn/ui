import { ChevronDown, SlidersHorizontal, X } from 'lucide-react'
import { type ReactNode, useState } from 'react'

import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover'
import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/ui/tooltip'
import { cn } from '@/lib/utils'

import { FilterField } from './FilterField'
import { clearFiltersPatch, countActiveFilters, type FilterDefinition, type FilterValues, filterChangePatch } from './filterDefinition'
import { DEFAULT_FILTER_SLAB_LABELS, type FilterSlabLabels } from './filterSlabLabels'

export interface FilterSlabProps<V extends FilterValues> {
  /** The filters, declared once at module scope. */
  definitions: ReadonlyArray<FilterDefinition<V>>
  /** The current values, typically read from the URL. */
  values: V
  /** Called with one patch per change, including cascaded clears. */
  onChange: (patch: Partial<V>) => void
  /** Overrides for any user-facing string. */
  labels?: Partial<FilterSlabLabels>
  /** Content before the slab, such as a search box. */
  leading?: ReactNode
  /** Content after the filter fields inside the popover. */
  extra?: ReactNode
}

/** A filter slab: a count badge and inline clear, opening a popover of declarative, cascading filter fields. */
export function FilterSlab<V extends FilterValues>({
  definitions,
  values,
  onChange,
  labels: labelOverrides,
  leading,
  extra,
}: FilterSlabProps<V>) {
  const labels = { ...DEFAULT_FILTER_SLAB_LABELS, ...labelOverrides }
  const [isOpen, setIsOpen] = useState(false)
  const activeCount = countActiveFilters(definitions, values)
  const isActive = activeCount > 0
  const clearAll = () => onChange(clearFiltersPatch(definitions))

  return (
    <div className="flex items-center gap-2">
      {leading}
      <Popover open={isOpen} onOpenChange={setIsOpen}>
        <div
          data-active={isActive || undefined}
          className="flex h-9 items-center rounded-lg border bg-background transition-colors duration-150 ease-out data-active:border-primary/50 data-active:bg-accent"
        >
          <PopoverTrigger asChild>
            <Button type="button" variant="ghost" className="h-full gap-2 rounded-lg px-3 hover:bg-transparent">
              <SlidersHorizontal aria-hidden />
              <span>{labels.filters}</span>
              {isActive && (
                <Badge data-testid="filter-count" aria-hidden className="min-w-5 px-1.5 tabular-nums">
                  {activeCount.toLocaleString()}
                </Badge>
              )}
              <span className="sr-only">{isActive ? labels.active(activeCount) : labels.none}</span>
              <ChevronDown
                aria-hidden
                className={cn('transition-transform duration-200 ease-out motion-reduce:transition-none', isOpen && 'rotate-180')}
              />
            </Button>
          </PopoverTrigger>
          {isActive && (
            <Tooltip>
              <TooltipTrigger asChild>
                <Button type="button" variant="ghost" size="icon-sm" className="me-0.5" aria-label={labels.clearAll} onClick={clearAll}>
                  <X aria-hidden />
                </Button>
              </TooltipTrigger>
              <TooltipContent>{labels.clearAll}</TooltipContent>
            </Tooltip>
          )}
        </div>
        <PopoverContent align="start" aria-label={labels.filters} className="w-80 p-0">
          <div className="flex items-center justify-between border-b px-4 py-2.5">
            <h2 className="font-semibold text-sm">{labels.filters}</h2>
            <Button type="button" variant="ghost" size="sm" disabled={!isActive} onClick={clearAll}>
              {labels.clearAll}
            </Button>
          </div>
          <div className="grid max-h-[min(70vh,32rem)] gap-4 overflow-y-auto p-4">
            {definitions.map((definition) => (
              <FilterField
                key={definition.key}
                definition={definition}
                values={values}
                labels={labels}
                onValueChange={(value) => onChange(filterChangePatch(definitions, definition.key, value))}
              />
            ))}
            {extra}
          </div>
        </PopoverContent>
      </Popover>
    </div>
  )
}
