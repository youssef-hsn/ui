import type { ReactNode } from 'react'

/** Dialog chrome a draft's form reports up to the host. */
export type DraftMeta = { title: string; description?: string; contentClassName?: string }

/** Renders a draft's form; `close` discards the draft. */
export type DraftRender = (close: () => void) => ReactNode

/** One in-progress dialog. `openerID` is the draft that opened it, if any. */
export type Draft = { id: string; openerID?: string; summary?: string; render: DraftRender; meta?: DraftMeta }

/** Every open draft, newest first, plus which one is active and whether the stack is minimized. */
export type DraftStack = { drafts: Draft[]; activeID: string | null; isMinimized: boolean }

export const EMPTY_DRAFT_STACK: DraftStack = { drafts: [], activeID: null, isMinimized: false }

const findDraft = (stack: DraftStack, id: string | undefined) =>
  id == null ? undefined : stack.drafts.find((draft) => draft.id === id)

/** The chain of openers from the root down to `id`, stopping at a missing opener or a cycle. */
export function lineageOf(stack: DraftStack, id: string): Draft[] {
  const lineage: Draft[] = []
  const seen = new Set<string>()
  let current = findDraft(stack, id)
  while (current != null && !seen.has(current.id)) {
    seen.add(current.id)
    lineage.unshift(current)
    current = findDraft(stack, current.openerID)
  }
  return lineage
}

/** Adds a draft as the newest and active one; past `limit`, evicts the oldest draft outside its lineage. */
export function pushDraft(stack: DraftStack, draft: Draft, limit: number): { stack: DraftStack; evicted?: Draft } {
  const next: DraftStack = { drafts: [draft, ...stack.drafts], activeID: draft.id, isMinimized: false }
  if (next.drafts.length <= limit) return { stack: next }
  const lineageIDs = new Set(lineageOf(next, draft.id).map((item) => item.id))
  const evicted = [...next.drafts].reverse().find((item) => !lineageIDs.has(item.id)) ?? next.drafts.at(-1)
  if (evicted == null) return { stack: next }
  return { stack: { ...next, drafts: next.drafts.filter((item) => item !== evicted) }, evicted }
}

/** Removes a draft. Closing the active draft resumes its opener, else the newest remaining draft. */
export function removeDraft(stack: DraftStack, id: string): DraftStack {
  const removed = findDraft(stack, id)
  if (removed == null) return stack
  const drafts = stack.drafts.filter((draft) => draft !== removed)
  if (drafts.length === 0) return EMPTY_DRAFT_STACK
  if (stack.activeID !== id) return { ...stack, drafts }
  const opener = drafts.find((draft) => draft.id === removed.openerID)
  return { ...stack, drafts, activeID: (opener ?? drafts[0])?.id ?? null }
}

/** Makes a draft active and shows the stack. */
export function activateDraft(stack: DraftStack, id: string): DraftStack {
  if (findDraft(stack, id) == null) return stack
  if (stack.activeID === id && !stack.isMinimized) return stack
  return { ...stack, activeID: id, isMinimized: false }
}

const sameMeta = (a: DraftMeta | undefined, b: DraftMeta) =>
  a != null && a.title === b.title && a.description === b.description && a.contentClassName === b.contentClassName

/** Records the dialog chrome a draft's form reported. */
export function setDraftMeta(stack: DraftStack, id: string, meta: DraftMeta): DraftStack {
  const target = findDraft(stack, id)
  if (target == null || sameMeta(target.meta, meta)) return stack
  return { ...stack, drafts: stack.drafts.map((draft) => (draft === target ? { ...draft, meta } : draft)) }
}

/** Hides every draft while keeping its state. */
export function minimizeStack(stack: DraftStack): DraftStack {
  if (stack.drafts.length === 0 || stack.isMinimized) return stack
  return { ...stack, isMinimized: true }
}

/** Shows the active draft again. */
export function restoreStack(stack: DraftStack): DraftStack {
  if (!stack.isMinimized) return stack
  return { ...stack, isMinimized: false }
}
