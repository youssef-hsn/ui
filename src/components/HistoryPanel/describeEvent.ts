import type { AuditEvent, HistoryChange, HistoryEntry, HistoryField, HistoryVocabulary } from './historyTypes'

type Words = { yes: string; no: string; changed: string }

const DEFAULT_WORDS: Words = { yes: 'Yes', no: 'No', changed: 'Changed' }

const isEmpty = (value: unknown) => value == null || value === ''

const isPlainObject = (value: unknown) => typeof value === 'object' && value != null && !Array.isArray(value)

const holdsObject = (value: unknown) => isPlainObject(value) || (Array.isArray(value) && value.some(isPlainObject))

function humanize(code: string) {
  const words = code
    .replace(/([a-z0-9])([A-Z])/g, '$1 $2')
    .replace(/[._-]+/g, ' ')
    .trim()
    .toLowerCase()
  return words.charAt(0).toUpperCase() + words.slice(1)
}

function textOf(value: unknown, field: HistoryField | undefined, words: Words) {
  if (isEmpty(value)) return null
  if (field?.format != null) return field.format(value)
  if (typeof value === 'boolean') return value ? words.yes : words.no
  return String(value)
}

function listOf(value: unknown, field: HistoryField | undefined, words: Words) {
  if (!Array.isArray(value)) return []
  return value.flatMap((item) => textOf(item, field, words) ?? [])
}

function describeChange(
  code: string,
  { before, after }: AuditEvent['changes'][string],
  vocabulary: HistoryVocabulary,
  words: Words,
): HistoryChange | null {
  if (isEmpty(before) && isEmpty(after)) return null
  const field = vocabulary.fields?.[code]
  const label = field?.label ?? humanize(code)

  const isShownAsNote = field?.isHidden === true || (field?.format == null && (holdsObject(before) || holdsObject(after)))
  if (isShownAsNote) {
    if (JSON.stringify(before) === JSON.stringify(after)) return null
    return { kind: 'note', field: label, note: words.changed }
  }

  if (Array.isArray(before) || Array.isArray(after)) {
    const earlier = listOf(before, field, words)
    const later = listOf(after, field, words)
    const added = later.filter((item) => !earlier.includes(item))
    const removed = earlier.filter((item) => !later.includes(item))
    if (added.length === 0 && removed.length === 0) return null
    return { kind: 'list', field: label, added, removed }
  }

  const beforeText = textOf(before, field, words)
  const afterText = textOf(after, field, words)
  if (beforeText === afterText) return null
  return { kind: 'value', field: label, before: beforeText, after: afterText }
}

/** Turns an event as the server stores it into an entry in words, using the vocabulary for action, field and value text. */
export function describeEvent(event: AuditEvent, vocabulary: HistoryVocabulary): HistoryEntry {
  const words = { ...DEFAULT_WORDS, ...vocabulary.words }
  const changes = Object.entries(event.changes).flatMap(
    ([code, change]) => describeChange(code, change, vocabulary, words) ?? [],
  )
  return {
    id: event.id,
    action: vocabulary.actions[event.action] ?? humanize(event.action),
    occurredAt: event.occurredAt,
    actor: event.actorName || undefined,
    reason: event.reason || undefined,
    about: event.about,
    changes,
  }
}
