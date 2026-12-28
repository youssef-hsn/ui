import { cloneElement, type ReactElement } from 'react'

import { HistoryChangeLine } from './HistoryChangeLine'
import type { HistoryPanelLabels } from './historyPanelLabels'
import type { HistoryEntry } from './historyTypes'

export interface HistoryItemProps {
  /** The entry to write out. */
  entry: HistoryEntry
  /** Turns the entry's ISO time into the text shown. */
  formatTime: (occurredAt: string) => string
  /** Merged labels. */
  labels: HistoryPanelLabels
}

const LINK_CLASS = 'rounded-sm text-primary-deep underline decoration-primary-deep/40 underline-offset-4 outline-none hover:decoration-primary-deep focus-visible:ring-[3px] focus-visible:ring-ring/50'

/** One entry: what happened and to what, when and by whom, why, and field by field what changed. Focusable by script so a list can move focus to it. */
export function HistoryItem({ entry, formatTime, labels }: HistoryItemProps) {
  const { action, about, occurredAt, actor, reason, changes = [] } = entry
  const aboutContent = about == null ? null : <bdi>{about.label}</bdi>

  return (
    <li className="py-4 text-sm first:pt-0 not-last:border-b">
      <div
        tabIndex={-1}
        className="grid gap-1 rounded-md outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50"
      >
        <p className="wrap-anywhere flex flex-wrap items-baseline gap-x-2">
          <span className="font-medium">{action}</span>
          {about != null &&
            (about.link == null ? (
              <span>{aboutContent}</span>
            ) : (
              cloneElement(about.link as ReactElement<{ className?: string }>, { className: LINK_CLASS }, aboutContent)
            ))}
        </p>
        <p className="flex flex-wrap gap-x-2 text-muted-foreground">
          <time dateTime={occurredAt}>
            <bdi>{formatTime(occurredAt)}</bdi>
          </time>
          <span aria-hidden>·</span>
          <span>{actor == null ? labels.system : <>{labels.by} <bdi>{actor}</bdi></>}</span>
        </p>
        {reason != null && (
          <p className="wrap-anywhere">
            {labels.reason} <bdi>{reason}</bdi>
          </p>
        )}
        {changes.length > 0 && (
          <ul className="mt-1 grid gap-1">
            {changes.map((change, index) => (
              <li key={`${index}-${change.field}`}>
                <HistoryChangeLine change={change} labels={labels} />
              </li>
            ))}
          </ul>
        )}
      </div>
    </li>
  )
}
