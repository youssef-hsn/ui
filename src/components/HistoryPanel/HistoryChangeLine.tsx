import { ArrowRight } from 'lucide-react'

import type { HistoryPanelLabels } from './historyPanelLabels'
import type { HistoryChange } from './historyTypes'

export interface HistoryChangeLineProps {
  /** The change to write out. */
  change: HistoryChange
  /** Merged labels. */
  labels: HistoryPanelLabels
}

function Values({ items }: { items: readonly string[] }) {
  return items.map((item, index) => (
    <span key={`${index}-${item}`}>
      {index > 0 && ', '}
      <bdi>{item}</bdi>
    </span>
  ))
}

/** One field's change in words: before and after with an arrow, what a list gained and lost, or only that a hidden value changed. */
export function HistoryChangeLine({ change, labels }: HistoryChangeLineProps) {
  if (change.kind === 'note') {
    return (
      <p className="wrap-anywhere">
        {labels.fieldValue(change.field)} <bdi>{change.note}</bdi>
      </p>
    )
  }

  if (change.kind === 'list') {
    const hasAdded = change.added.length > 0
    const hasRemoved = change.removed.length > 0
    return (
      <p className="wrap-anywhere flex flex-wrap gap-x-2">
        {hasAdded && (
          <span>
            {labels.listAddedFirst(change.field)} <Values items={change.added} />.
          </span>
        )}
        {hasAdded && hasRemoved && ' '}
        {hasRemoved && (
          <span>
            {hasAdded ? labels.listRemoved : labels.listRemovedFirst(change.field)} <Values items={change.removed} />.
          </span>
        )}
      </p>
    )
  }

  return (
    <p className="wrap-anywhere">
      {labels.fieldValue(change.field)}{' '}
      <bdi className="text-muted-foreground">{change.before ?? labels.emptyValue}</bdi>{' '}
      <span role="img" aria-label={labels.changedTo} className="inline-block align-middle text-muted-foreground rtl:rotate-180">
        <ArrowRight aria-hidden className="size-3.5" />
      </span>{' '}
      <bdi className="text-foreground">{change.after ?? labels.emptyValue}</bdi>
    </p>
  )
}
