import { createContext, useContext } from 'react'
import { useStore } from 'zustand'

import type { DraftRuntime } from './draftRuntime'
import type { DraftStackActions, DraftStackState, DraftStackStore } from './draftStackStore'

/** What a draft's own tree knows about itself. */
export type DraftControls = { id: string; isActive: boolean; close: () => void }

export const DraftStackContext = createContext<{ store: DraftStackStore; runtime: DraftRuntime } | null>(null)
export const DraftControlsContext = createContext<DraftControls | null>(null)

const useDraftStackContext = () => {
  const context = useContext(DraftStackContext)
  if (context == null) throw new Error('useDraftStack must be used inside DraftStackProvider')
  return context
}

/** Selects from the nearest provider's store. Throws outside `DraftStackProvider`. */
export function useDraftStack<T>(selector: (state: DraftStackState) => T): T {
  return useStore(useDraftStackContext().store, selector)
}

/** The stable actions object. */
export function useDraftActions(): DraftStackActions {
  return useDraftStack((state) => state.actions)
}

/** Every open draft, newest first. */
export function useDrafts() {
  return useDraftStack((state) => state.drafts)
}

/** The active draft's id, or `null`. */
export function useActiveDraftID(): string | null {
  return useDraftStack((state) => state.activeID)
}

/** Whether the stack is minimized. */
export function useIsDraftStackMinimized(): boolean {
  return useDraftStack((state) => state.isMinimized)
}

/** How many drafts are open. */
export function useDraftCount(): number {
  return useDraftStack((state) => state.drafts.length)
}

/** The provider's runtime. */
export function useDraftRuntime(): DraftRuntime {
  return useDraftStackContext().runtime
}

/** The enclosing draft's controls, or `null` outside a draft. */
export function useDraftControls(): DraftControls | null {
  return useContext(DraftControlsContext)
}
