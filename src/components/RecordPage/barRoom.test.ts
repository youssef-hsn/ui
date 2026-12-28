import { describe, expect, it } from 'vitest'

import { barRoomFor } from './barRoom'

describe('barRoomFor', () => {
  it('is tight and puts the status on its own line below 40rem', () => {
    expect(barRoomFor(39.99)).toEqual({ isStatusInBar: false, maxBeside: 0, isTight: true })
    expect(barRoomFor(0)).toEqual({ isStatusInBar: false, maxBeside: 0, isTight: true })
  })

  it('puts the status in the bar from 40rem, with no action beside the primary', () => {
    expect(barRoomFor(40)).toEqual({ isStatusInBar: true, maxBeside: 0, isTight: false })
    expect(barRoomFor(51.99)).toEqual({ isStatusInBar: true, maxBeside: 0, isTight: false })
  })

  it('keeps one action beside the primary from 52rem', () => {
    expect(barRoomFor(52)).toEqual({ isStatusInBar: true, maxBeside: 1, isTight: false })
    expect(barRoomFor(63.99)).toEqual({ isStatusInBar: true, maxBeside: 1, isTight: false })
  })

  it('keeps two actions beside the primary from 64rem, and no more however wide', () => {
    expect(barRoomFor(64)).toEqual({ isStatusInBar: true, maxBeside: 2, isTight: false })
    expect(barRoomFor(200)).toEqual({ isStatusInBar: true, maxBeside: 2, isTight: false })
  })
})
