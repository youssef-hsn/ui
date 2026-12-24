import type { ReactNode } from 'react'

import type { ComboboxFetchInput } from '@/components/Combobox/comboboxTypes'

/** One result row. `icon` sits at the start: a photo, initials, or an icon. `actionLabel` is the verb at the end, for records that differ in what opening them does. */
export type QuickOpenItem = {
  id: string
  label: string
  description?: string
  icon?: ReactNode
  actionLabel?: string
}

/** Where the rows come from. The first five `items` are listed, in the order they arrive. A remote combobox's source works as is: `{ ...customerSource, toItem }`. */
export type QuickOpenSource<T> = {
  queryKey: readonly unknown[]
  fetchPage: (input: ComboboxFetchInput) => Promise<{ items: T[] }>
  toItem: (record: T) => QuickOpenItem
}
