import type { ReactElement } from 'react'

/** One value that changed. `null` or missing means it was empty. */
export type HistoryValueChange = { kind: 'value'; field: string; before?: string | null; after?: string | null }

/** A list that changed, told as what came and what went. */
export type HistoryListChange = { kind: 'list'; field: string; added: readonly string[]; removed: readonly string[] }

/** A change whose value is not shown, such as a password. */
export type HistoryNoteChange = { kind: 'note'; field: string; note: string }

export type HistoryChange = HistoryValueChange | HistoryListChange | HistoryNoteChange

/** One entry, already in words. */
export type HistoryEntry = {
  id: string
  /** What happened, such as "Warehouse added". */
  action: string
  /** When it happened, as an ISO 8601 string. */
  occurredAt: string
  /** Who did it. Leave it out when the system did. */
  actor?: string
  /** Why, when the person was asked. */
  reason?: string
  /** The other record or the part this is about. `link` is an empty link element to it. */
  about?: { label: string; link?: ReactElement }
  /** What changed, field by field. */
  changes?: readonly HistoryChange[]
}

/** An event as the server stores it: codes and raw values, no words. */
export type AuditEvent = {
  id: string
  /** The action's code, such as `product.warehouseAdded`. */
  action: string
  occurredAt: string
  actorName?: string | null
  reason?: string | null
  about?: { label: string; link?: ReactElement }
  /** Only the fields that really changed, with their values before and after. */
  changes: Readonly<Record<string, { before: unknown; after: unknown }>>
}

/** How one stored field is named and written. */
export type HistoryField = {
  /** The field's name as people know it. */
  label: string
  /** Turns a stored value into text, such as an amount or a date. */
  format?: (value: unknown) => string
  /** Never shows the value, only that it changed. */
  isHidden?: boolean
}

/** The words for stored codes. */
export type HistoryVocabulary = {
  /** Text for each action code. */
  actions: Readonly<Record<string, string>>
  /** Name and format for each field code. */
  fields?: Readonly<Record<string, HistoryField>>
  /** Words for `true`, `false`, and a changed value that is not shown. */
  words?: Partial<{ yes: string; no: string; changed: string }>
}
