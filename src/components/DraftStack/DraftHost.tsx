import { type CSSProperties, useEffect, useLayoutEffect, useRef } from 'react'

import { DIALOG_LAYOUT_CLASS } from '@/components/FormDialog/dialogLayout'
import { Dialog, DialogContent } from '@/components/ui/dialog'
import { cn } from '@/lib/utils'

import { DRAFT_BARS } from './bars/draftBars'
import type { DraftBarVariant } from './bars/draftBarTypes'
import { DraftHeader } from './DraftHeader'
import { DEFAULT_DRAFT_LABELS, type DraftLabels } from './draftLabels'
import type { DraftRuntime } from './draftRuntime'
import type { Draft } from './draftStack'
import { useActiveDraftID, useDraftActions, useDraftRuntime, useDrafts, useIsDraftStackMinimized } from './draftStackContext'
import { focusFirstField } from './focusFirstField'

export interface DraftHostProps {
  /** The style of the bar that shows open drafts. */
  bar?: DraftBarVariant
  /** What Escape does: discard the active draft, or minimize the stack. An outside press always minimizes, so it never discards work. */
  dismiss?: 'close' | 'minimize'
  /** Overrides for any user-facing string. */
  labels?: Partial<DraftLabels>
}

function DraftSlot({ drafts, activeID, runtime }: { drafts: Draft[]; activeID: string | null; runtime: DraftRuntime }) {
  const slot = useRef<HTMLDivElement>(null)
  const previousActiveID = useRef(activeID)
  const pendingFocus = useRef(0)

  useLayoutEffect(() => {
    const element = slot.current
    if (element == null) return
    let activeContainer: HTMLDivElement | undefined
    for (const draft of drafts) {
      const container = runtime.containerFor(draft.id)
      if (container.parentElement !== element) element.append(container)
      container.hidden = draft.id !== activeID
      if (draft.id === activeID) activeContainer = container
    }
    const hasSwitched = previousActiveID.current !== activeID
    previousActiveID.current = activeID
    if (activeContainer == null) return
    const focused = element.ownerDocument.activeElement
    const isFocusLost = focused == null || focused === element.ownerDocument.body || focused.closest('[hidden]') != null
    if (isFocusLost) {
      focusFirstField(activeContainer)
      return
    }
    if (!hasSwitched) return
    cancelAnimationFrame(pendingFocus.current)
    // Deferred: a closing popover's focus trap is removed in a passive effect and would pull focus back.
    pendingFocus.current = requestAnimationFrame(() => {
      if (!activeContainer.contains(element.ownerDocument.activeElement)) focusFirstField(activeContainer)
    })
  }, [drafts, activeID, runtime])

  useEffect(() => () => cancelAnimationFrame(pendingFocus.current), [])

  return <div ref={slot} className="flex min-h-0 flex-1 flex-col" />
}

/** The chrome for the draft stack: one dialog showing the active draft, the bar of open drafts, and the header. */
export function DraftHost({ bar = 'numbered', dismiss = 'close', labels: labelOverrides }: DraftHostProps) {
  const labels = { ...DEFAULT_DRAFT_LABELS, ...labelOverrides }
  const drafts = useDrafts()
  const activeID = useActiveDraftID()
  const isMinimized = useIsDraftStackMinimized()
  const actions = useDraftActions()
  const runtime = useDraftRuntime()

  const active = drafts.find((draft) => draft.id === activeID)
  const isStacked = drafts.length > 1
  const { Bar, reserveRem } = DRAFT_BARS[bar]
  const reserve = isStacked ? reserveRem(drafts.length) : 0
  const closeActive = () => {
    if (active != null) actions.remove(active.id)
  }

  return (
    <Dialog open={active != null && !isMinimized} onOpenChange={(next) => !next && closeActive()}>
      <DialogContent
        showCloseButton={false}
        style={{ '--draft-bar-reserve': `${reserve}rem` } as CSSProperties}
        className={cn(
          DIALOG_LAYOUT_CLASS,
          isStacked &&
            'max-h-[calc(100svh-2rem-var(--draft-bar-reserve))] translate-y-[calc(-50%+var(--draft-bar-reserve)/2)]',
          active?.meta?.contentClassName,
          'overflow-visible',
        )}
        {...(active?.meta?.description == null && { 'aria-describedby': undefined })}
        onOpenAutoFocus={(event) => {
          event.preventDefault()
          if (active != null) focusFirstField(runtime.containerFor(active.id))
        }}
        onEscapeKeyDown={(event) => {
          if (dismiss !== 'minimize') return
          event.preventDefault()
          actions.minimize()
        }}
        onInteractOutside={(event) => {
          if (runtime.isDraftInteraction(event.detail.originalEvent)) {
            event.preventDefault()
            return
          }
          event.preventDefault()
          actions.minimize()
        }}
      >
        {isStacked && (
          <Bar
            drafts={drafts}
            activeID={activeID}
            onActivate={actions.activate}
            onClose={actions.remove}
            labels={labels}
          />
        )}
        <div className="-m-1 flex min-h-0 flex-1 flex-col gap-4 overflow-y-auto p-1">
          <DraftHeader meta={active?.meta} onMinimize={actions.minimize} onClose={closeActive} labels={labels} />
          <DraftSlot drafts={drafts} activeID={activeID} runtime={runtime} />
        </div>
      </DialogContent>
    </Dialog>
  )
}
