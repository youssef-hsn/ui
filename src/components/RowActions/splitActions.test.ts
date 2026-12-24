import { describe, expect, it } from 'vitest'

import { splitActions } from './splitActions'

const ACTIONS = ['view', 'edit', 'archive', 'delete']

describe('splitActions', () => {
  it.each(['hybrid', 'text'] as const)('keeps the first two inline in %s mode', (display) => {
    expect(splitActions(ACTIONS, display, 2)).toEqual({ inline: ['view', 'edit'], overflow: ['archive', 'delete'] })
  })

  it('keeps every action inline in icon mode', () => {
    expect(splitActions(ACTIONS, 'icon', 2)).toEqual({ inline: ACTIONS, overflow: [] })
  })

  it('has no overflow when everything fits', () => {
    expect(splitActions(['view', 'edit'], 'hybrid', 2)).toEqual({ inline: ['view', 'edit'], overflow: [] })
  })

  it('moves everything into the menu when nothing may stay inline', () => {
    expect(splitActions(['view'], 'text', 0)).toEqual({ inline: [], overflow: ['view'] })
  })

  it('handles no actions', () => {
    expect(splitActions([], 'hybrid', 2)).toEqual({ inline: [], overflow: [] })
  })
})
