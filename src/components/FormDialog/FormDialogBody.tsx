import { CircleAlert } from 'lucide-react'
import type { ReactNode } from 'react'

import { Button } from '@/components/ui/button'
import { getErrorMessage } from '@/lib/errorMessage'

export interface FormDialogBodyProps {
  /** The dialog header: title and description. */
  header?: ReactNode
  /** Called by Cancel. */
  onClose: () => void
  /** Cancel button text. */
  cancelLabel: string
  /** Submit button text. */
  submitLabel: string
  /** Submit button text while saving. */
  pendingLabel: string
  /** Disables submit and shows `pendingLabel`. */
  isPending?: boolean
  /** Any thrown value; shown as one human message next to the actions. */
  error?: unknown
  /** Called on submit. The native event never bubbles past this form. */
  onSubmit: () => void
  /** Content between the header and the scrolling body, such as a draft bar. */
  beforeContent?: ReactNode
  /** Replaces the default Cancel/Submit footer. */
  footer?: ReactNode
  /** The form fields. */
  children: ReactNode
}

/** The inside of a form dialog: header, a body that scrolls on its own, the error, and actions that stay put. */
export function FormDialogBody({
  header,
  onClose,
  cancelLabel,
  submitLabel,
  pendingLabel,
  isPending = false,
  error,
  onSubmit,
  beforeContent,
  footer,
  children,
}: FormDialogBodyProps) {
  return (
    <form
      noValidate
      className="flex min-h-0 flex-1 flex-col gap-4"
      onSubmit={(event) => {
        event.preventDefault()
        event.stopPropagation()
        onSubmit()
      }}
    >
      {header}
      {beforeContent}
      <div data-slot="form-dialog-body" className="-m-1 grid min-h-24 flex-1 content-start gap-4 overflow-y-auto p-1">
        {children}
      </div>
      {error != null && (
        <div
          role="alert"
          className="flex items-start gap-2 rounded-md border border-destructive/30 bg-destructive/10 px-3 py-2 text-foreground text-sm"
        >
          <CircleAlert aria-hidden className="mt-0.5 size-4 shrink-0 text-destructive" />
          <span>{getErrorMessage(error)}</span>
        </div>
      )}
      {footer ?? (
        <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
          <Button type="button" variant="outline" onClick={onClose}>
            {cancelLabel}
          </Button>
          <Button type="submit" disabled={isPending}>
            {isPending ? pendingLabel : submitLabel}
          </Button>
        </div>
      )}
    </form>
  )
}
