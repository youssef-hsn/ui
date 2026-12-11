import { describe, expect, it } from 'vitest'

import { cornerInset, roundedSquarePath } from './superellipse'

describe('superellipse corners', () => {
  it('matches a circular arc at k = 1', () => {
    expect(cornerInset(100, 1)).toBeCloseTo(29.29, 2)
  })

  it('hugs the corner closer at k = 2 (squircle)', () => {
    expect(cornerInset(100, 2)).toBeCloseTo(15.91, 2)
  })

  it('draws a closed path that stays inside the box', () => {
    const d = roundedSquarePath(200, 48, 2)
    const numbers = d.match(/-?\d+(\.\d+)?/g)?.map(Number) ?? []
    expect(d.startsWith('M')).toBe(true)
    expect(d.trim().endsWith('Z')).toBe(true)
    expect(Math.min(...numbers)).toBeGreaterThanOrEqual(0)
    expect(Math.max(...numbers)).toBeLessThanOrEqual(200)
  })
})
