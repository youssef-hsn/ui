import { describe, expect, it, vi } from 'vitest'

import { createDraftStackStore } from './draftStackStore'

const render = () => null

describe('draft stack store', () => {
  it('issues sequential ids', () => {
    const store = createDraftStackStore()
    const { push } = store.getState().actions
    expect(push({ render })).toBe('draft-1')
    expect(push({ render })).toBe('draft-2')
  })

  it('reports the evicted draft', () => {
    const onEvict = vi.fn()
    const store = createDraftStackStore({ limit: 1, onEvict })
    store.getState().actions.push({ render })
    store.getState().actions.push({ render })
    expect(onEvict).toHaveBeenCalledOnce()
    expect(onEvict).toHaveBeenCalledWith(expect.objectContaining({ id: 'draft-1' }))
  })

  it('keeps the actions object stable', () => {
    const store = createDraftStackStore()
    const before = store.getState().actions
    before.push({ render })
    expect(store.getState().actions).toBe(before)
  })

  it('seeds meta.title from title', () => {
    const store = createDraftStackStore()
    store.getState().actions.push({ title: 'New order', render })
    expect(store.getState().drafts[0]?.meta).toEqual({ title: 'New order' })
  })
})
