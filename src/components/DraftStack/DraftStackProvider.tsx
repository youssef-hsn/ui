import { type ReactNode, useEffect, useLayoutEffect, useRef, useState } from 'react'

import { DraftEntryRoot } from './DraftEntryRoot'
import { createDraftRuntime, type DraftRuntime } from './draftRuntime'
import type { Draft } from './draftStack'
import { DraftStackContext, useActiveDraftID, useDrafts, useIsDraftStackMinimized } from './draftStackContext'
import { createDraftStackStore } from './draftStackStore'

export interface DraftStackProviderProps {
  /** Most drafts open at once. Read once, when the provider mounts. */
  limit?: number
  /** Called after a draft is discarded to make room for a new one. */
  onEvict?: (draft: Draft) => void
  /** The workspace, including a `DraftHost` somewhere inside. */
  children: ReactNode
}

function DraftRoots({ runtime }: { runtime: DraftRuntime }) {
  const drafts = useDrafts()
  const activeID = useActiveDraftID()
  const isMinimized = useIsDraftStackMinimized()

  useEffect(() => {
    runtime.release(new Set(drafts.map((draft) => draft.id)))
  }, [drafts, runtime])

  return drafts.map((draft) => (
    <DraftEntryRoot
      key={draft.id}
      draft={draft}
      isActive={draft.id === activeID && !isMinimized}
      container={runtime.containerFor(draft.id)}
      onInteraction={runtime.markInteraction}
    />
  ))
}

/** Owns a draft stack scoped to this subtree and renders every live draft, so drafts survive the host unmounting. */
export function DraftStackProvider({ limit, onEvict, children }: DraftStackProviderProps) {
  const onEvictRef = useRef(onEvict)
  useLayoutEffect(() => {
    onEvictRef.current = onEvict
  })
  const [store] = useState(() => createDraftStackStore({ limit, onEvict: (draft) => onEvictRef.current?.(draft) }))
  const [runtime] = useState(createDraftRuntime)
  const [value] = useState(() => ({ store, runtime }))

  return (
    <DraftStackContext value={value}>
      {children}
      <DraftRoots runtime={runtime} />
    </DraftStackContext>
  )
}
