import { createStore, type StoreApi } from 'zustand'

import {
  activateDraft,
  type Draft,
  type DraftMeta,
  type DraftStack,
  EMPTY_DRAFT_STACK,
  minimizeStack,
  pushDraft,
  removeDraft,
  restoreStack,
  setDraftMeta,
} from './draftStack'

export const DEFAULT_DRAFT_LIMIT = 5

/** A draft to open. `title` seeds `meta.title` until the form reports its own. */
export type NewDraft = Omit<Draft, 'id' | 'meta'> & { title?: string }

/** Every way to change the stack. One object, created once, so it is a stable reference. */
export type DraftStackActions = {
  push: (draft: NewDraft) => string
  remove: (id: string) => void
  activate: (id: string) => void
  minimize: () => void
  restore: () => void
  setMeta: (id: string, meta: DraftMeta) => void
  clear: () => void
}

export type DraftStackState = DraftStack & { actions: DraftStackActions }
export type DraftStackStore = StoreApi<DraftStackState>

/** `limit` caps open drafts; `onEvict` hears about a draft dropped to make room. */
export type DraftStackOptions = { limit?: number; onEvict?: (draft: Draft) => void }

/** Creates a draft stack store scoped to one provider. Ids are `draft-1`, `draft-2`, … per store. */
export function createDraftStackStore({ limit = DEFAULT_DRAFT_LIMIT, onEvict }: DraftStackOptions = {}): DraftStackStore {
  let nextID = 1
  return createStore<DraftStackState>()((set, get) => {
    const update = (transition: (stack: DraftStack) => DraftStack) => {
      const current = get()
      const next = transition(current)
      if (next !== current) set({ drafts: next.drafts, activeID: next.activeID, isMinimized: next.isMinimized })
    }

    const actions: DraftStackActions = {
      push: ({ title, ...draft }) => {
        const id = `draft-${nextID++}`
        const result = pushDraft(get(), { ...draft, id, meta: title != null ? { title } : undefined }, limit)
        set({ drafts: result.stack.drafts, activeID: result.stack.activeID, isMinimized: result.stack.isMinimized })
        if (result.evicted != null) onEvict?.(result.evicted)
        return id
      },
      remove: (id) => update((stack) => removeDraft(stack, id)),
      activate: (id) => update((stack) => activateDraft(stack, id)),
      minimize: () => update(minimizeStack),
      restore: () => update(restoreStack),
      setMeta: (id, meta) => update((stack) => setDraftMeta(stack, id, meta)),
      clear: () => set(EMPTY_DRAFT_STACK),
    }

    return { ...EMPTY_DRAFT_STACK, actions }
  })
}
