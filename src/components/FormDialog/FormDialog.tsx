import type { ReactNode } from 'react'

import { useDraftControls } from '@/components/DraftStack/draftStackContext'
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { cn } from '@/lib/utils'

import { DIALOG_LAYOUT_CLASS } from './dialogLayout'
import { DraftFormDialog } from './DraftFormDialog'
import { FormDialogBody } from './FormDialogBody'

const CLOSE_BUTTON_AT_INLINE_END = '[&>[data-slot=dialog-close]]:right-auto [&>[data-slot=dialog-close]]:end-4'

export interface FormDialogProps {
  /** Whether the dialog is open. */
  open: boolean
  /** Called on Cancel, Escape, the close button, or an outside click. */
  onClose: () => void
  /** The dialog title and accessible name. */
  title: string
  /** A sentence under the title; also the dialog's accessible description. */
  description?: string
  /** Submit button text. */
  submitLabel: string
  /** Submit button text while saving. */
  pendingLabel: string
  /** Cancel button text. */
  cancelLabel?: string
  /** Disables submit and shows `pendingLabel`. */
  isPending?: boolean
  /** Any thrown value; shown as one human message next to the actions. */
  error?: unknown
  /** Called on submit. The native event never bubbles to a page form. */
  onSubmit: () => void
  /** The form fields. */
  children: ReactNode
  /** Content between the header and the body. */
  beforeContent?: ReactNode
  /** Replaces the default Cancel/Submit footer. */
  footer?: ReactNode
  /** Classes for the dialog panel, such as a wider `sm:max-w-2xl`. */
  contentClassName?: string
}

/** A create/edit dialog with a scrolling body, the error pinned next to the actions, and a submit that never bubbles. Inside a draft, it renders as that draft's body instead of a nested dialog. */
export function FormDialog(props: FormDialogProps) {
  const draft = useDraftControls()
  if (draft != null) return props.open ? <DraftFormDialog draftID={draft.id} {...props} /> : null
  return <StandaloneFormDialog {...props} />
}

function StandaloneFormDialog({
  open,
  onClose,
  title,
  description,
  cancelLabel = 'Cancel',
  contentClassName,
  ...bodyProps
}: FormDialogProps) {
  return (
    <Dialog open={open} onOpenChange={(next) => !next && onClose()}>
      <DialogContent
        className={cn(DIALOG_LAYOUT_CLASS, CLOSE_BUTTON_AT_INLINE_END, contentClassName)}
        {...(description == null && { 'aria-describedby': undefined })}
      >
        <FormDialogBody
          {...bodyProps}
          onClose={onClose}
          cancelLabel={cancelLabel}
          header={
            <DialogHeader className="pe-6 sm:text-start">
              <DialogTitle>{title}</DialogTitle>
              {description != null && <DialogDescription>{description}</DialogDescription>}
            </DialogHeader>
          }
        />
      </DialogContent>
    </Dialog>
  )
}
