import { useRef } from 'react'

import { Dialog, DialogContent, DialogTitle } from '@/components/ui/dialog'
import { cn } from '@/lib/utils'

import { DEFAULT_QUICK_OPEN_LABELS, type QuickOpenLabels } from './quickOpenLabels'
import { QuickOpenPanel } from './QuickOpenPanel'
import type { QuickOpenSource } from './quickOpenTypes'
import { useFocusReturn } from './useFocusReturn'

/** Room for the search box, five rows and the borders, so the dialog is as tall while loading or empty. */
const STEADY_HEIGHT_CLASS = 'min-h-[min(22.5rem+3px,80dvh)]'

/** Covers any normal request. After it the dialog can be left again, so a request that hangs traps nobody. */
const EXIT_LOCK_MS = 3_000

export interface QuickOpenProps<T> {
  /** Whether the dialog is open. */
  open: boolean
  /** Called when the dialog should close: once a choice has gone through, on Escape, and on a press outside. */
  onClose: () => void
  /** The dialog's accessible name, such as "Message a teammate". Screen readers announce it; it is not shown. */
  title: string
  /** Hint in the search box, and its accessible name, such as "Search teammates". */
  placeholder: string
  /** Where the rows come from. `fetchPage({ searchTerm, pageSize, signal })` resolves to `{ items }`, best match first. `toItem` turns a record into a row: `{ id, label, description?, icon?, actionLabel? }`. */
  source: QuickOpenSource<T>
  /** Opens the chosen record. Return a promise to keep the dialog open until it settles; a rejection's message is shown in the dialog. */
  onSelect: (record: T) => void | Promise<unknown>
  /** Overrides for any user-facing string. */
  labels?: Partial<QuickOpenLabels>
}

/** Find a record by name and open it, in one dialog. Type, and Enter opens the first match. Each row can name what opening it does, such as Start, Open or Reopen. */
export function QuickOpen<T>({
  open,
  onClose,
  title,
  placeholder,
  source,
  onSelect,
  labels,
}: QuickOpenProps<T>) {
  const openingSinceRef = useRef<number>(undefined)
  const focusHandlers = useFocusReturn()
  const canLeave = () => openingSinceRef.current == null || Date.now() - openingSinceRef.current >= EXIT_LOCK_MS

  return (
    <Dialog open={open} onOpenChange={(next) => !next && canLeave() && onClose()}>
      <DialogContent
        aria-describedby={undefined}
        showCloseButton={false}
        className={cn(
          'top-4 flex max-h-[calc(100dvh-2rem)] translate-y-0 flex-col gap-0 overflow-hidden rounded-xl p-0 data-[state=closed]:hidden motion-reduce:data-[state=open]:animate-none sm:top-[16dvh] sm:max-h-[80dvh] sm:max-w-xl',
          STEADY_HEIGHT_CLASS,
        )}
        {...focusHandlers}
      >
        <DialogTitle className="sr-only">{title}</DialogTitle>
        <QuickOpenPanel
          placeholder={placeholder}
          source={source}
          onSelect={onSelect}
          onClose={onClose}
          openingSinceRef={openingSinceRef}
          labels={{ ...DEFAULT_QUICK_OPEN_LABELS, ...labels }}
        />
      </DialogContent>
    </Dialog>
  )
}
