import { memo, type SyntheticEvent, useCallback, useEffect, useMemo, useRef } from 'react'
import { createPortal } from 'react-dom'

import type { Draft } from './draftStack'
import { DraftControlsContext, useDraftActions } from './draftStackContext'

export interface DraftEntryRootProps {
  /** The draft to render. */
  draft: Draft
  /** Whether this draft is the one on screen. */
  isActive: boolean
  /** The stable DOM node the draft renders into. */
  container: HTMLDivElement
  /** Marks native events from inside the draft, so the host's dialog treats them as inside. */
  onInteraction: (event: SyntheticEvent) => void
}

/** Renders one draft's form into its container. A draft whose form renders nothing closes itself. */
export const DraftEntryRoot = memo(function DraftEntryRoot({ draft, isActive, container, onInteraction }: DraftEntryRootProps) {
  const { remove } = useDraftActions()
  const close = useCallback(() => remove(draft.id), [remove, draft.id])
  const controls = useMemo(() => ({ id: draft.id, isActive, close }), [draft.id, isActive, close])
  const body = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (!body.current?.hasChildNodes()) close()
  }, [close])

  return createPortal(
    <div ref={body} className="flex min-h-0 flex-1 flex-col" onPointerDownCapture={onInteraction} onFocusCapture={onInteraction}>
      <DraftControlsContext value={controls}>{draft.render(close)}</DraftControlsContext>
    </div>,
    container,
  )
})
