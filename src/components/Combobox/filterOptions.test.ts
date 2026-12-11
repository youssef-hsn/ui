import { describe, expect, it } from 'vitest'

import { buildSearchIndex, normalizeSearchText, searchOptions } from './filterOptions'

const option = (label: string, description?: string, code?: string) => ({ value: label, label, description, code })

describe('normalizeSearchText', () => {
  it('ignores case, Latin accents, and extra spaces', () => {
    expect(normalizeSearchText('  Crème  BRÛLÉE ')).toBe('creme brulee')
  })
  it('ignores Arabic diacritics and tatweel', () => {
    expect(normalizeSearchText('مُحَمّـد')).toBe('محمد')
  })
  it('unifies alef, ya, and ta marbuta forms', () => {
    expect(normalizeSearchText('أحمد إيمان آمنة ٱلنور هدى رحمة')).toBe('احمد ايمان امنه النور هدي رحمه')
  })
})

describe('searchOptions', () => {
  const index = buildSearchIndex([option('Port depot', 'North wing'), option('North depot'), option('Northgate'), option('East dock', undefined, 'WH-07')])
  it('returns every option for a blank term', () => {
    expect(searchOptions(index, '   ')).toHaveLength(4)
  })
  it('ranks label-prefix matches first, keeping source order inside each group', () => {
    expect(searchOptions(index, 'nórth').map((o) => o.label)).toEqual(['North depot', 'Northgate', 'Port depot'])
  })
  it('requires every token, searching label, description, and code', () => {
    expect(searchOptions(index, 'dock wh-07').map((o) => o.label)).toEqual(['East dock'])
  })
})
