import { describe, expect, it } from 'vitest'

import { filledMarks, isComplete, progressRatio } from './progressMath'

describe('progressRatio', () => {
  it.each([
    [0, 5, 0],
    [3, 5, 0.6],
    [5, 5, 1],
    [7, 5, 1],
    [-1, 5, 0],
    [0, 0, 0],
    [2, 0, 0],
    [Number.NaN, 5, 0],
  ])('%s of %s is %s', (value, total, expected) => {
    expect(progressRatio(value, total)).toBe(expected)
  })
})

describe('isComplete', () => {
  it('needs something to complete', () => {
    expect(isComplete(0, 0)).toBe(false)
    expect(isComplete(4, 5)).toBe(false)
    expect(isComplete(5, 5)).toBe(true)
    expect(isComplete(6, 5)).toBe(true)
  })
})

describe('filledMarks', () => {
  it('fills whole marks only and never more than there are', () => {
    expect(filledMarks(2.9, 5)).toBe(2)
    expect(filledMarks(9, 5)).toBe(5)
    expect(filledMarks(-2, 5)).toBe(0)
  })
})
