import { useLayoutEffect, useRef } from 'react'

import { useDraftActions } from '@/components/DraftStack/draftStackContext'
import type { OpenDraftInput } from '@/components/DraftStack/useOpenDraft'

/** Opens drafts once on mount, oldest first, so a story starts mid-workflow. */
export function SeedDrafts({
  drafts,
  activeIndex,
  minimized = false,
}: {
  drafts: Array<OpenDraftInput & { openerIndex?: number }>
  activeIndex?: number
  minimized?: boolean
}) {
  const actions = useDraftActions()
  const hasSeeded = useRef(false)

  useLayoutEffect(() => {
    if (hasSeeded.current) return
    hasSeeded.current = true
    const ids: string[] = []
    for (const { openerIndex, ...draft } of drafts) {
      ids.push(actions.push({ ...draft, openerID: openerIndex != null ? ids[openerIndex] : undefined }))
    }
    const activeID = activeIndex != null ? ids[activeIndex] : undefined
    if (activeID != null) actions.activate(activeID)
    if (minimized) actions.minimize()
  }, [actions, drafts, activeIndex, minimized])

  return null
}
