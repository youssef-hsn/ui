import { useCallback, useId, useMemo } from 'react'

import type { ComboboxOption } from '@/components/Combobox/comboboxTypes'
import { RemoteCombobox } from '@/components/Combobox/RemoteCombobox'
import { SectionHeading } from '@/components/SectionHeading/SectionHeading'
import { cn } from '@/lib/utils'

import { LinkedRecordRow } from './LinkedRecordRow'
import type { LinkBlocker, LinkedRecord, LinkedRecordsAdd } from './linkedRecordTypes'
import { DEFAULT_LINKED_RECORDS_LABELS, type LinkedRecordsLabels } from './linkedRecordsLabels'
import { LinkedRecordsStatus } from './LinkedRecordsStatus'
import { LinkNotice } from './LinkNotice'
import { RemoveLinkDialog } from './RemoveLinkDialog'
import { useLinkChanges } from './useLinkChanges'

export interface LinkedRecordsProps<T> {
  /** The section heading, such as "Warehouses". */
  title: string
  /** The heading level that fits the page outline. */
  headingLevel?: 2 | 3
  /** The records linked to the one on screen. The caller refreshes them before `onAdd` and `onRemove` resolve. */
  records: readonly LinkedRecord[]
  /** First load: shows skeleton rows. */
  isLoading?: boolean
  /** A human message for a list that failed to load. */
  error?: string
  /** Called by the "Try again" button shown with `error`. */
  onRetry?: () => void
  /** What it takes to add a link. Leave it out when the person may not add, and there is no Add button. */
  add?: LinkedRecordsAdd<T>
  /** Removes a link. Leave it out when the person may not remove: no ✕, and no Undo after an add. */
  onRemove?: (record: LinkedRecord) => Promise<void>
  /** What removing does and does not do, shown in the confirmation. */
  removalNote?: (record: LinkedRecord) => string
  /** Returns the records that stopped a removal from the error it threw, or nothing for an ordinary failure. */
  getBlockers?: (error: unknown) => readonly LinkBlocker[] | undefined
  /** Overrides for any user-facing string. */
  labels?: Partial<LinkedRecordsLabels>
  /** Classes for the section. */
  className?: string
}

/** A section listing the records linked to the one on screen, with add and remove in place. Put it on both records of a link. */
export function LinkedRecords<T>({
  title,
  headingLevel = 2,
  records,
  isLoading = false,
  error,
  onRetry,
  add,
  onRemove,
  removalNote,
  getBlockers,
  labels: labelOverrides,
  className,
}: LinkedRecordsProps<T>) {
  const labels = { ...DEFAULT_LINKED_RECORDS_LABELS, ...labelOverrides }
  const headingID = useId()
  const changes = useLinkChanges({ onAdd: add?.onAdd, onRemove, getBlockers, labels })
  const { notice, removal } = changes
  const linkedIDs = useMemo(() => new Set(records.map((record) => record.id)), [records])
  const getDisabledReason = useCallback(
    (option: ComboboxOption) => (linkedIDs.has(option.value) ? labels.alreadyAdded : undefined),
    [linkedIDs, labels.alreadyAdded],
  )
  const undoRecord = notice?.undoID == null ? undefined : records.find((record) => record.id === notice.undoID)
  const canUndo = onRemove != null && undoRecord != null
  const hasList = error == null && !isLoading

  const addButton =
    add != null && hasList ? (
      <RemoteCombobox
        appearance="action"
        source={add.source}
        placeholder={add.label}
        isSaving={changes.isAdding || changes.isUndoing}
        getDisabledReason={getDisabledReason}
        createLabel={add.createLabel}
        renderCreateDialog={add.renderCreateDialog}
        onSelect={(option) => {
          if (option != null) void changes.addRecord(option)
        }}
      />
    ) : undefined

  const noticeLine = notice != null && (
    <LinkNotice
      ref={changes.noticeRef}
      tone={notice.tone}
      message={notice.message}
      undoLabel={canUndo ? labels.undo : undefined}
      isUndoing={changes.isUndoing}
      onUndo={canUndo ? () => void changes.undo(undoRecord) : undefined}
    />
  )

  return (
    <section aria-labelledby={headingID} className={cn('grid gap-3', className)}>
      <div>
        <SectionHeading
          id={headingID}
          title={title}
          level={headingLevel}
          count={hasList ? records.length : undefined}
          action={addButton}
          headingRef={changes.headingRef}
        />
        <div role="status">{notice?.tone === 'status' && noticeLine}</div>
        {notice?.tone === 'alert' && noticeLine}
      </div>
      <LinkedRecordsStatus
        error={error}
        onRetry={onRetry}
        retryLabel={labels.retry}
        isLoading={isLoading}
        loadingLabel={labels.loading}
        isEmpty={records.length === 0}
        emptyText={labels.empty}
      />
      {hasList && records.length > 0 && (
        <ul className="divide-y overflow-hidden rounded-lg border">
          {records.map((record) => (
            <LinkedRecordRow
              key={record.id}
              record={record}
              isLit={record.id === changes.litID}
              removeLabel={onRemove == null ? undefined : labels.remove(record.name)}
              onRemove={() => changes.openRemoval(record)}
              removeButtonRef={changes.registerRemoveButton(record.id)}
            />
          ))}
        </ul>
      )}
      {removal != null && (
        <RemoveLinkDialog
          removal={removal}
          note={removalNote?.(removal.record)}
          labels={labels}
          onConfirm={() => void changes.confirmRemoval()}
          onClose={changes.closeRemoval}
          onCloseAutoFocus={changes.handleRemovalCloseFocus}
        />
      )}
    </section>
  )
}
