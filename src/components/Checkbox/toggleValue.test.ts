import { describe, expect, it } from 'vitest'

import { toggleValue } from './toggleValue'

const OPTIONS = ['mon', 'tue', 'wed']

describe('toggleValue', () => {
  it('adds in option order, not press order', () => {
    expect(toggleValue(['wed'], 'mon', true, OPTIONS)).toEqual(['mon', 'wed'])
  })

  it('removes', () => {
    expect(toggleValue(['mon', 'wed'], 'mon', false, OPTIONS)).toEqual(['wed'])
  })

  it('never adds a value twice', () => {
    expect(toggleValue(['mon'], 'mon', true, OPTIONS)).toEqual(['mon'])
  })

  it('keeps saved values that are missing from the options', () => {
    expect(toggleValue(['retired'], 'tue', true, OPTIONS)).toEqual(['retired', 'tue'])
  })
})
