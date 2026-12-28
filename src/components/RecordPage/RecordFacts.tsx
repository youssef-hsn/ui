import type { ReactNode } from 'react'

import { cn } from '@/lib/utils'

import { DEFAULT_RECORD_FACTS_LABELS, type RecordFactsLabels } from './recordPageLabels'

export type RecordFact = {
  /** What the fact is, such as "Category". */
  label: string
  /** The value. Left out or empty, it reads "Not set". */
  value?: ReactNode
}

export interface RecordFactsProps {
  /** The facts, in reading order. */
  facts: readonly RecordFact[]
  /** Overrides for any user-facing string. */
  labels?: Partial<RecordFactsLabels>
  /** Classes for the list. */
  className?: string
}

const isMissing = (value: ReactNode) => value == null || value === '' || value === false

/** A record's facts as a description list. Fills as many columns as fit, so it reads the same in the narrow facts column and across a phone-width page. */
export function RecordFacts({ facts, labels: labelOverrides, className }: RecordFactsProps) {
  const labels = { ...DEFAULT_RECORD_FACTS_LABELS, ...labelOverrides }
  return (
    <dl className={cn('grid grid-cols-[repeat(auto-fill,minmax(min(100%,12rem),1fr))] gap-x-6 gap-y-4', className)}>
      {facts.map(({ label, value }) => (
        <div key={label} className="min-w-0">
          <dt className="text-muted-foreground text-sm">{label}</dt>
          <dd className="wrap-anywhere mt-0.5 font-medium">
            {isMissing(value) ? <span className="font-normal text-muted-foreground">{labels.notSet}</span> : value}
          </dd>
        </div>
      ))}
    </dl>
  )
}
