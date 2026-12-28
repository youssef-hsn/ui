import type { ReactNode } from 'react'

/** One selectable row. `code` renders as a mono badge, `description` as a muted second line. `disabledReason` keeps the row visible but unpickable and shows why at its end, such as "Added". */
export type ComboboxOption = { value: string; label: string; description?: string; code?: string; disabledReason?: string }

/** How the trigger looks: an input-like `field`, a compact "Add …" `action` button, or the value of a table `cell`. */
export type ComboboxAppearance = 'field' | 'action' | 'cell'

/** A footer button that starts creating a new option, named after the typed term when there is one. */
export type ComboboxCreateAction = { label: string; onTrigger: () => void }

/** A secondary footer button, such as "Manage warehouses". */
export type ComboboxFooterAction = { label: string; icon?: ReactNode; onTrigger: () => void }

export const COMBOBOX_PAGE_SIZE = 5

/** One page of results from a server-backed source. Pages are 1-based. */
export type ComboboxPage<T> = { items: T[]; page: number; pageCount: number; total: number }

/** What a source receives for each page request. Pass `signal` to `fetch` so superseded requests abort. */
export type ComboboxFetchInput = { page: number; pageSize: number; searchTerm: string; signal: AbortSignal }

/** A server-backed option source. Define it at module scope (or memoize it) so `toOption` stays stable. */
export type ComboboxSource<T> = {
  queryKey: readonly unknown[]
  fetchPage: (input: ComboboxFetchInput) => Promise<ComboboxPage<T>>
  toOption: (item: T) => ComboboxOption
  enabled?: boolean
  blockedBy?: string
}

/** Renders the dialog that creates a missing option. Call `onCreated` with the new option, or `onCancel`. */
export type ComboboxCreateDialogRenderer = (input: {
  searchTerm: string
  onCreated: (option: ComboboxOption) => void
  onCancel: () => void
}) => ReactNode
