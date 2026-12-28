import type { ReactElement } from 'react'

import type { ComboboxCreateDialogRenderer, ComboboxOption, ComboboxSource } from '@/components/Combobox/comboboxTypes'

/** One record linked to the one on screen. */
export type LinkedRecord = {
  /** Matches the `value` of the same record's option in the Add list, so it can be marked as already added. */
  id: string
  /** The record's name, and its link text. */
  name: string
  /** A short code, shown in mono. */
  code?: string
  /** One muted line under the name. */
  description?: string
  /** An empty link element to the record's own page, such as a router `<Link to="…" />`. Leave it out when the person may not open it. */
  link?: ReactElement
}

/** `alreadyLinked` means someone else linked it first, so there is nothing to undo. */
export type LinkAddOutcome = 'added' | 'alreadyLinked'

/** A record that stops a link from being removed. */
export type LinkBlocker = { id: string; label: string; link?: ReactElement }

/** Everything needed to add a link from here. */
export type LinkedRecordsAdd<T> = {
  /** The Add button's text, such as "Add warehouse". */
  label: string
  /** The records that can be linked, searched and paged on the server. */
  source: ComboboxSource<T>
  /** Saves the link. Resolve after the new record is in `records`. */
  onAdd: (option: ComboboxOption) => Promise<LinkAddOutcome>
  /** Footer label for creating a missing record, such as "New warehouse". Needs `renderCreateDialog`. */
  createLabel?: string
  /** Renders the form that creates a missing record. The new record is linked as soon as it exists. */
  renderCreateDialog?: ComboboxCreateDialogRenderer
}
