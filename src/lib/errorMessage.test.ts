import { expect, it } from 'vitest'

import { getErrorMessage } from './errorMessage'

const DEFAULT_FALLBACK = 'The request failed without a message. Check your connection and try again.'

it('reads Error.message', () => {
  expect(getErrorMessage(new Error('Customer “Nova” already exists'))).toBe('Customer “Nova” already exists')
})

it('reads a message field from plain objects', () => {
  expect(getErrorMessage({ message: 'Name taken' })).toBe('Name taken')
})

it('returns strings as they are', () => {
  expect(getErrorMessage('Warehouse is closed')).toBe('Warehouse is closed')
})

it('falls back only when there is no message', () => {
  expect(getErrorMessage(null)).toBe(DEFAULT_FALLBACK)
  expect(getErrorMessage({})).toBe(DEFAULT_FALLBACK)
})
