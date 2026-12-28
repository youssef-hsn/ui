import { Loader2 } from 'lucide-react'
import { cloneElement, useEffect, useRef } from 'react'

import { Button } from '@/components/ui/button'
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog'

import type { LinkedRecordsLabels } from './linkedRecordsLabels'
import type { Removal } from './useLinkChanges'

const BLOCKER_LINK_PROPS = {
  className:
    'wrap-anywhere rounded-sm font-medium underline underline-offset-4 outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50',
}

export interface RemoveLinkDialogProps {
  /** The record being removed and how the removal is going. */
  removal: Removal
  /** What removing does and does not do. Shown under the title. */
  note?: string
  /** Every string the dialog shows. */
  labels: LinkedRecordsLabels
  /** Called when "Remove link" is pressed. */
  onConfirm: () => void
  /** Called on Keep, Close, Escape, or an outside press. Ignored while the removal is pending. */
  onClose: () => void
  /** Called after the dialog closes, to choose where focus goes. */
  onCloseAutoFocus: (event: Event) => void
}

/** Asks before a link is removed, and turns into an explanation with the blocking records when the server refuses. Pending, it ignores every way out. */
export function RemoveLinkDialog({ removal, note, labels, onConfirm, onClose, onCloseAutoFocus }: RemoveLinkDialogProps) {
  const keepRef = useRef<HTMLButtonElement>(null)
  const closeRef = useRef<HTMLButtonElement>(null)
  const { record, isOpen, isPending, error, refusal } = removal
  const description = refusal?.message ?? note
  const isRefused = refusal != null

  useEffect(() => {
    if (isRefused) closeRef.current?.focus({ preventScroll: true })
  }, [isRefused])

  const pendingClass = 'aria-disabled:cursor-not-allowed aria-disabled:opacity-50'

  return (
    <Dialog open={isOpen} onOpenChange={(next) => !next && onClose()}>
      <DialogContent
        role="alertdialog"
        showCloseButton={false}
        className="max-h-[calc(100dvh-2rem)] overflow-y-auto"
        onOpenAutoFocus={(event) => {
          event.preventDefault()
          keepRef.current?.focus({ preventScroll: true })
        }}
        onCloseAutoFocus={onCloseAutoFocus}
        {...(description == null && { 'aria-describedby': undefined })}
      >
        <DialogHeader className="sm:text-start">
          <DialogTitle>{refusal == null ? labels.removeTitle(record.name) : labels.blockedTitle(record.name)}</DialogTitle>
          {description != null && <DialogDescription>{description}</DialogDescription>}
        </DialogHeader>
        {refusal != null && (
          <>
            <ul aria-label={labels.blockers} className="grid gap-2 text-sm">
              {refusal.blockers.map(({ id, label, link }) => (
                <li key={id}>
                  {link == null ? (
                    <span className="wrap-anywhere font-medium">{label}</span>
                  ) : (
                    cloneElement(link, BLOCKER_LINK_PROPS, label)
                  )}
                </li>
              ))}
            </ul>
            <DialogFooter>
              <Button ref={closeRef} type="button" variant="outline" onClick={onClose}>
                {labels.close}
              </Button>
            </DialogFooter>
          </>
        )}
        {refusal == null && (
          <>
            {error != null && (
              <p role="alert" className="wrap-anywhere text-sm">
                {error}
              </p>
            )}
            <DialogFooter>
              <Button
                ref={keepRef}
                type="button"
                variant="outline"
                aria-disabled={isPending || undefined}
                onClick={isPending ? undefined : onClose}
                className={pendingClass}
              >
                {labels.keep}
              </Button>
              <Button
                type="button"
                variant="destructive"
                aria-disabled={isPending || undefined}
                aria-busy={isPending || undefined}
                onClick={isPending ? undefined : onConfirm}
                className={pendingClass}
              >
                {isPending && <Loader2 aria-hidden className="animate-spin motion-reduce:animate-none" />}
                {isPending ? labels.removing : labels.removeLink}
              </Button>
            </DialogFooter>
          </>
        )}
      </DialogContent>
    </Dialog>
  )
}
