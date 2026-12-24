import { describe, expect, it } from 'vitest'

import { isStepSelectable, stepStatus } from './stepStatus'

const step = { id: 'items', label: 'Items' }

describe('stepStatus', () => {
  it('follows position around the current step', () => {
    expect(stepStatus(step, 0, 1)).toBe('complete')
    expect(stepStatus(step, 1, 1)).toBe('current')
    expect(stepStatus(step, 2, 1)).toBe('upcoming')
  })

  it('lets a step be finished out of order', () => {
    expect(stepStatus({ ...step, isComplete: true }, 3, 1)).toBe('complete')
    expect(stepStatus({ ...step, isComplete: false }, 0, 1)).toBe('upcoming')
  })

  it('shows the current step as current even when it is finished', () => {
    expect(stepStatus({ ...step, isComplete: true }, 1, 1)).toBe('current')
  })

  it('has no current step in a checklist', () => {
    expect(stepStatus(step, 0, undefined)).toBe('upcoming')
    expect(stepStatus({ ...step, isComplete: true }, 0, undefined)).toBe('complete')
  })
})

describe('isStepSelectable', () => {
  it('goes back to finished steps by default', () => {
    expect(isStepSelectable('complete', 'completed')).toBe(true)
    expect(isStepSelectable('current', 'completed')).toBe(false)
    expect(isStepSelectable('upcoming', 'completed')).toBe(false)
  })

  it('goes anywhere else when all steps are selectable', () => {
    expect(isStepSelectable('upcoming', 'all')).toBe(true)
    expect(isStepSelectable('current', 'all')).toBe(false)
  })
})
