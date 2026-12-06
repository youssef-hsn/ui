import { useLayoutEffect } from 'react'

import { useDraftActions } from '@/components/DraftStack/draftStackContext'

import type { FormDialogProps } from './FormDialog'
import { FormDialogBody } from './FormDialogBody'

export interface DraftFormDialogProps extends Omit<FormDialogProps, 'open'> {
  /** The draft this form renders inside. */
  draftID: string
}

/** A `FormDialog` rendered inside a draft: reports its title to the host and renders only the body. */
export function DraftFormDialog({ draftID, title, description, contentClassName, cancelLabel = 'Cancel', ...bodyProps }: DraftFormDialogProps) {
  const { setMeta } = useDraftActions()

  useLayoutEffect(() => {
    setMeta(draftID, { title, description, contentClassName })
  }, [setMeta, draftID, title, description, contentClassName])

  return <FormDialogBody {...bodyProps} cancelLabel={cancelLabel} header={null} />
}
