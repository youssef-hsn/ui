import { describe, expect, it } from 'vitest'

import {
  activateDraft,
  type Draft,
  type DraftStack,
  EMPTY_DRAFT_STACK,
  lineageOf,
  minimizeStack,
  pushDraft,
  removeDraft,
  setDraftMeta,
} from './draftStack'

const draft = (id: string, openerID?: string): Draft => ({ id, openerID, render: () => null })
const stackOf = (...drafts: Draft[]) =>
  drafts.reduceRight((stack, d) => pushDraft(stack, d, 10).stack, EMPTY_DRAFT_STACK)
const ids = (stack: DraftStack) => stack.drafts.map((d) => d.id)

describe('draft stack', () => {
  it('pushes to the front, activates, and un-minimizes', () => {
    const stack = pushDraft({ ...stackOf(draft('a')), isMinimized: true }, draft('b'), 5).stack
    expect(ids(stack)).toEqual(['b', 'a'])
    expect(stack.activeID).toBe('b')
    expect(stack.isMinimized).toBe(false)
  })

  it('evicts the oldest draft past the limit', () => {
    const { stack, evicted } = pushDraft(stackOf(draft('c'), draft('b'), draft('a')), draft('d'), 3)
    expect(ids(stack)).toEqual(['d', 'c', 'b'])
    expect(evicted?.id).toBe('a')
  })

  it('spares the new draft’s lineage when evicting', () => {
    const { stack, evicted } = pushDraft(stackOf(draft('b', 'a'), draft('x'), draft('a')), draft('c', 'b'), 3)
    expect(ids(stack)).toEqual(['c', 'b', 'a'])
    expect(evicted?.id).toBe('x')
  })

  it('resumes the opener when the active child closes', () => {
    expect(removeDraft(stackOf(draft('child', 'parent'), draft('parent')), 'child').activeID).toBe('parent')
  })

  it('resumes the opener after another draft was activated in between', () => {
    let stack = pushDraft(EMPTY_DRAFT_STACK, draft('a'), 5).stack
    stack = pushDraft(stack, draft('b'), 5).stack
    stack = activateDraft(stack, 'a')
    stack = pushDraft(stack, draft('c', 'a'), 5).stack
    expect(removeDraft(stack, 'c').activeID).toBe('a')
  })

  it('falls back to the newest draft when the opener is gone', () => {
    expect(removeDraft(stackOf(draft('c', 'a'), draft('b')), 'c').activeID).toBe('b')
  })

  it('keeps the active draft when a paused one closes', () => {
    expect(removeDraft(stackOf(draft('b'), draft('a')), 'a').activeID).toBe('b')
  })

  it('returns to the empty stack when the last draft closes', () => {
    expect(removeDraft({ ...stackOf(draft('a')), isMinimized: true }, 'a')).toEqual(EMPTY_DRAFT_STACK)
  })

  it('returns the same object for unknown ids and unchanged meta', () => {
    const before = stackOf(draft('b'), draft('a'))
    expect(removeDraft(before, 'zzz')).toBe(before)
    expect(activateDraft(before, 'zzz')).toBe(before)
    const withMeta = setDraftMeta(before, 'a', { title: 'T' })
    expect(setDraftMeta(withMeta, 'a', { title: 'T' })).toBe(withMeta)
    expect(minimizeStack(EMPTY_DRAFT_STACK)).toBe(EMPTY_DRAFT_STACK)
  })

  it('lineage runs root to draft and stops at a missing opener', () => {
    expect(lineageOf(stackOf(draft('c', 'b'), draft('b', 'a'), draft('x')), 'c').map((d) => d.id)).toEqual(['b', 'c'])
  })

  it('removing an opener leaves its child active as a root', () => {
    const s = removeDraft(stackOf(draft('child', 'p'), draft('p')), 'p')
    expect(s.activeID).toBe('child')
    expect(lineageOf(s, 'child').map((d) => d.id)).toEqual(['child'])
  })
})
