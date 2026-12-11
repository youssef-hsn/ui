import { expect, it } from 'vitest'

import { createFakeSource } from '@/storyKit/fakeSource'

import { clearFiltersPatch, countActiveFilters, defineLocalFilter, filterChangePatch, toOptionSource } from './filterDefinition'

type V = { region?: string; city?: string; district?: string; status?: string }
const none = () => ({ options: [], isLoading: false })
const defs = [
  defineLocalFilter<V>({ key: 'region', label: 'Region', useOptions: none, clears: ['city'] }),
  defineLocalFilter<V>({ key: 'city', label: 'City', useOptions: none, clears: ['district'] }),
  defineLocalFilter<V>({ key: 'district', label: 'District', useOptions: none }),
  defineLocalFilter<V>({ key: 'status', label: 'Status', useOptions: none }),
]

it('sets the value and clears dependents transitively', () => {
  expect(filterChangePatch(defs, 'region', 'r2')).toEqual({ region: 'r2', city: undefined, district: undefined })
})
it('treats undefined as “all”', () => {
  expect(filterChangePatch(defs, 'status', undefined)).toEqual({ status: undefined })
})
it('terminates on cyclic clears', () => {
  const cyclic = [
    defineLocalFilter<V>({ key: 'region', label: 'Region', useOptions: none, clears: ['city'] }),
    defineLocalFilter<V>({ key: 'city', label: 'City', useOptions: none, clears: ['region'] }),
  ]
  expect(filterChangePatch(cyclic, 'region', 'r1')).toEqual({ region: 'r1', city: undefined })
})
it('counts only non-empty values', () => {
  expect(countActiveFilters(defs, { region: 'r1', city: '', status: 'open' })).toBe(2)
})
it('clears every filter', () => {
  expect(clearFiltersPatch(defs)).toEqual({ region: undefined, city: undefined, district: undefined, status: undefined })
})
it('maps remote items to options', async () => {
  const source = toOptionSource(
    createFakeSource({
      key: ['x'],
      items: () => [{ id: '1', name: 'One' }],
      toOption: (i) => ({ value: i.id, label: i.name }),
      searchText: (i) => i.name,
      latencyMs: 0,
    }),
  )
  const page = await source.fetchPage({ page: 1, pageSize: 5, searchTerm: '', signal: new AbortController().signal })
  expect(page.items).toEqual([{ value: '1', label: 'One' }])
})
