import { describe, expect, it } from 'vitest'

import { DEFAULT_DISPLAY_PREFERENCES, parseDisplayPreferences } from './displayPreferences'

describe('parseDisplayPreferences', () => {
  it('defaults to hybrid actions', () => {
    expect(DEFAULT_DISPLAY_PREFERENCES).toEqual({ actionDisplay: 'hybrid' })
  })

  it('reads a saved preference', () => {
    expect(parseDisplayPreferences('{"actionDisplay":"icon"}')).toEqual({ actionDisplay: 'icon' })
  })

  it.each([
    ['nothing saved', null],
    ['broken JSON', '{"actionDisplay":'],
    ['a non-object', '"icon"'],
    ['null', 'null'],
    ['an unknown mode', '{"actionDisplay":"emoji"}'],
    ['a missing key', '{}'],
  ])('falls back to the defaults for %s', (_, raw) => {
    expect(parseDisplayPreferences(raw)).toEqual(DEFAULT_DISPLAY_PREFERENCES)
  })

  it('drops keys it does not know', () => {
    expect(parseDisplayPreferences('{"actionDisplay":"text","theme":"dark"}')).toEqual({ actionDisplay: 'text' })
  })
})
