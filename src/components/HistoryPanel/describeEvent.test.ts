import { describe, expect, it } from 'vitest'

import { describeEvent } from './describeEvent'
import type { AuditEvent, HistoryVocabulary } from './historyTypes'

const VOCABULARY: HistoryVocabulary = {
  actions: { 'product.updated': 'Product updated' },
  fields: {
    unitPrice: { label: 'Unit price', format: (value) => `AED ${Number(value).toFixed(2)}` },
    accessCode: { label: 'Access code', isHidden: true },
    isActive: { label: 'Active', format: (value) => (value === true ? 'On' : 'Off') },
    tags: { label: 'Tags' },
    zones: { label: 'Zones', format: (value) => String(value).toUpperCase() },
  },
}

const eventWith = (changes: AuditEvent['changes'], overrides: Partial<AuditEvent> = {}): AuditEvent => ({
  id: 'event-1',
  action: 'product.updated',
  occurredAt: '2026-06-18T09:42:00.000Z',
  changes,
  ...overrides,
})

const changesOf = (changes: AuditEvent['changes'], vocabulary: HistoryVocabulary = VOCABULARY) =>
  describeEvent(eventWith(changes), vocabulary).changes

describe('describeEvent', () => {
  it('uses the vocabulary text for a known action code', () => {
    expect(describeEvent(eventWith({}), VOCABULARY).action).toBe('Product updated')
  })

  it('humanizes an unknown action code', () => {
    expect(describeEvent(eventWith({}, { action: 'price_list.archived' }), VOCABULARY).action).toBe(
      'Price list archived',
    )
  })

  it('uses the vocabulary label for a known field', () => {
    expect(changesOf({ unitPrice: { before: 10, after: 12 } })).toEqual([
      { kind: 'value', field: 'Unit price', before: 'AED 10.00', after: 'AED 12.00' },
    ])
  })

  it('humanizes the code of an unknown field', () => {
    expect(changesOf({ reorderPoint: { before: 20, after: 35 } })).toEqual([
      { kind: 'value', field: 'Reorder point', before: '20', after: '35' },
    ])
  })

  it('lets a field format win over the built-in boolean words', () => {
    expect(changesOf({ isActive: { before: false, after: true } })).toEqual([
      { kind: 'value', field: 'Active', before: 'Off', after: 'On' },
    ])
  })

  it('writes booleans as Yes and No, or as the vocabulary words', () => {
    const change = { isBackorderable: { before: false, after: true } }
    expect(changesOf(change)).toEqual([{ kind: 'value', field: 'Is backorderable', before: 'No', after: 'Yes' }])
    expect(changesOf(change, { ...VOCABULARY, words: { yes: 'Oui', no: 'Non' } })).toEqual([
      { kind: 'value', field: 'Is backorderable', before: 'Non', after: 'Oui' },
    ])
  })

  it.each([null, undefined, ''])('turns %j into an empty value', (empty) => {
    expect(changesOf({ reorderPoint: { before: empty, after: 35 } })).toEqual([
      { kind: 'value', field: 'Reorder point', before: null, after: '35' },
    ])
  })

  it('writes numbers and strings as text', () => {
    expect(changesOf({ note: { before: 'Fragile', after: 0 } })).toEqual([
      { kind: 'value', field: 'Note', before: 'Fragile', after: '0' },
    ])
  })

  it('tells an array change as only what was added and removed, each formatted', () => {
    expect(changesOf({ zones: { before: ['a', 'b', 'c'], after: ['b', 'c', 'd', 'e'] } })).toEqual([
      { kind: 'list', field: 'Zones', added: ['D', 'E'], removed: ['A'] },
    ])
  })

  it('leaves out an array that gained and lost nothing, even if reordered', () => {
    expect(changesOf({ tags: { before: ['Fragile', 'Heavy'], after: ['Heavy', 'Fragile'] } })).toEqual([])
  })

  it('leaves out a field whose value is the same before and after', () => {
    expect(
      changesOf({
        reorderPoint: { before: 20, after: 20 },
        note: { before: null, after: '' },
        accessCode: { before: 'K-1', after: 'K-1' },
      }),
    ).toEqual([])
  })

  it('shows a hidden field as a note and never as its value', () => {
    const changes = changesOf({ accessCode: { before: 'K-4471', after: 'K-9203' } })
    expect(changes).toEqual([{ kind: 'note', field: 'Access code', note: 'Changed' }])
    expect(JSON.stringify(changes)).not.toMatch(/K-4471|K-9203/)
  })

  it('writes the note in the vocabulary word for changed', () => {
    expect(
      changesOf({ accessCode: { before: 'K-4471', after: 'K-9203' } }, { ...VOCABULARY, words: { changed: 'Modifié' } }),
    ).toEqual([{ kind: 'note', field: 'Access code', note: 'Modifié' }])
  })

  it('shows an object without a format as a note and never as its value', () => {
    const changes = changesOf({ dimensions: { before: { width: 40 }, after: { width: 55 } } })
    expect(changes).toEqual([{ kind: 'note', field: 'Dimensions', note: 'Changed' }])
  })

  it('formats an object that has a format', () => {
    const vocabulary: HistoryVocabulary = {
      actions: {},
      fields: { dimensions: { label: 'Size', format: (value) => `${(value as { width: number }).width} cm` } },
    }
    expect(changesOf({ dimensions: { before: { width: 40 }, after: { width: 55 } } }, vocabulary)).toEqual([
      { kind: 'value', field: 'Size', before: '40 cm', after: '55 cm' },
    ])
  })

  it('carries the event over without the empty parts', () => {
    const about = { label: 'North depot' }
    expect(describeEvent(eventWith({}, { actorName: 'Nadia Rahman', reason: 'Recount', about }), VOCABULARY)).toEqual({
      id: 'event-1',
      action: 'Product updated',
      occurredAt: '2026-06-18T09:42:00.000Z',
      actor: 'Nadia Rahman',
      reason: 'Recount',
      about,
      changes: [],
    })
    const bare = describeEvent(eventWith({}, { actorName: null, reason: null }), VOCABULARY)
    expect(bare.actor).toBeUndefined()
    expect(bare.reason).toBeUndefined()
  })
})
