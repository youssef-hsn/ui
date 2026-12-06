import { expect, it } from 'vitest'

import { clampTopBarHeight, keyToExpanded, snapsExpanded } from './snapResize'

it('clamps to the two heights', () => {
  expect(clampTopBarHeight(10)).toBe(56)
  expect(clampTopBarHeight(200)).toBe(88)
  expect(clampTopBarHeight(70)).toBe(70)
})
it('snaps at the midpoint', () => {
  expect(snapsExpanded(72)).toBe(true)
  expect(snapsExpanded(71.9)).toBe(false)
})
it('maps keys to a snap target', () => {
  expect(keyToExpanded('ArrowDown', false)).toBe(true)
  expect(keyToExpanded('ArrowUp', true)).toBe(false)
  expect(keyToExpanded('Enter', true)).toBe(false)
  expect(keyToExpanded(' ', false)).toBe(true)
  expect(keyToExpanded('Tab', false)).toBeNull()
})
