import { expect, it } from 'vitest'

import { createFakeSource } from './fakeSource'

const items = () => Array.from({ length: 12 }, (_, i) => ({ id: String(i + 1), name: `Item ${i + 1}` }))
const source = createFakeSource({
  key: ['items'],
  items,
  toOption: (i) => ({ value: i.id, label: i.name }),
  searchText: (i) => i.name,
  latencyMs: 0,
})
const input = (page: number, searchTerm = '') => ({ page, pageSize: 5, searchTerm, signal: new AbortController().signal })

it('pages the matching items', async () => {
  const last = await source.fetchPage(input(3))
  expect(last).toMatchObject({ page: 3, pageCount: 3, total: 12 })
  expect(last.items.map((i) => i.id)).toEqual(['11', '12'])
})
it('filters before paging', async () => {
  expect((await source.fetchPage(input(1, 'item 1'))).total).toBe(4)
})
it('rejects with AbortError when aborted', async () => {
  const controller = new AbortController()
  const slow = createFakeSource({
    key: ['slow'],
    items,
    toOption: (i) => ({ value: i.id, label: i.name }),
    searchText: (i) => i.name,
    latencyMs: 50,
  })
  const pending = slow.fetchPage({ ...input(1), signal: controller.signal })
  controller.abort()
  await expect(pending).rejects.toMatchObject({ name: 'AbortError' })
})
it('rejects with the configured message', async () => {
  const failing = createFakeSource({
    key: ['fail'],
    items,
    toOption: (i) => ({ value: i.id, label: i.name }),
    searchText: (i) => i.name,
    latencyMs: 0,
    failWith: () => 'Couldn’t load items.',
  })
  await expect(failing.fetchPage(input(1))).rejects.toThrow('Couldn’t load items.')
})
