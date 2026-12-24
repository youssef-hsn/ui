import { Fragment } from 'react'

import type { ActionDisplay } from '@/components/DisplayPreferences/displayPreferences'
import { useActionDisplay } from '@/components/DisplayPreferences/displayPreferencesContext'
import { cn } from '@/lib/utils'

import { ActionButton } from './ActionButton'
import type { RowAction } from './rowActionTypes'
import { RowActionsMenu } from './RowActionsMenu'
import { DEFAULT_ROW_ACTIONS_LABELS, type RowActionsLabels } from './rowActionsLabels'
import { splitActions } from './splitActions'

export interface RowActionsProps {
  /** Names the group for screen readers, including the row, such as "Actions for Nova Supply". */
  label: string
  /** The row's actions, most used first. Leave out the ones this person may not perform. */
  actions: readonly RowAction[]
  /** Overrides the person's preference for this table. */
  display?: ActionDisplay
  /** How many actions stay inline when text shows. The rest move into the menu. */
  maxInline?: number
  /** Overrides for any user-facing string. */
  labels?: Partial<RowActionsLabels>
  /** Classes for the group. */
  className?: string
}

/** A table row's actions. Follows the display preference, and keeps rows with text narrow by moving extra actions into a menu. */
export function RowActions({
  label,
  actions,
  display: displayOverride,
  maxInline = 2,
  labels: labelOverrides,
  className,
}: RowActionsProps) {
  const labels = { ...DEFAULT_ROW_ACTIONS_LABELS, ...labelOverrides }
  const display = useActionDisplay(displayOverride)
  if (actions.length === 0) return null

  const { inline, overflow } = splitActions(actions, display, maxInline)

  return (
    <div role="group" aria-label={label} className={cn('flex items-center justify-end gap-1', className)}>
      {inline.map((action, index) => (
        <Fragment key={action.id}>
          {action.startsGroup && index > 0 && <span aria-hidden className="mx-0.5 h-4 w-px bg-border" />}
          <ActionButton action={action} display={display} />
        </Fragment>
      ))}
      {overflow.length > 0 && <RowActionsMenu actions={overflow} label={labels.more} />}
    </div>
  )
}
