import { useContext, useMemo } from 'react'

import type { DraftRender } from './draftStack'
import { DraftStackContext, useDraftControls } from './draftStackContext'

/** A draft to open: its initial title, an optional summary for bars and the tray, and its form. */
export type OpenDraftInput = { title?: string; summary?: string; render: DraftRender }

/** Opens drafts, or `null` outside a provider. Opened from inside a draft, the new draft records it as its opener. */
export function useOptionalOpenDraft(): ((input: OpenDraftInput) => string) | null {
  const context = useContext(DraftStackContext)
  const openerID = useDraftControls()?.id
  return useMemo(
    () => (context == null ? null : (input: OpenDraftInput) => context.store.getState().actions.push({ ...input, openerID })),
    [context, openerID],
  )
}

/** Opens drafts. Throws outside `DraftStackProvider`. */
export function useOpenDraft(): (input: OpenDraftInput) => string {
  const openDraft = useOptionalOpenDraft()
  if (openDraft == null) throw new Error('useOpenDraft must be used inside DraftStackProvider')
  return openDraft
}
