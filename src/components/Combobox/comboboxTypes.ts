import type { ReactNode } from 'react'

/** One selectable row. `code` renders as a mono badge, `description` as a muted second line. */
export type ComboboxOption = { value: string; label: string; description?: string; code?: string }

/** A footer button that starts creating a new option, named after the typed term when there is one. */
export type ComboboxCreateAction = { label: string; onTrigger: () => void }

/** A secondary footer button, such as "Manage warehouses". */
export type ComboboxFooterAction = { label: string; icon?: ReactNode; onTrigger: () => void }
