import { Loader2, Search, X } from 'lucide-react'
import type { ComponentProps } from 'react'

import { Button } from '@/components/ui/button'
import { DialogClose } from '@/components/ui/dialog'

export interface QuickOpenSearchProps extends Omit<ComponentProps<'input'>, 'className' | 'role'> {
  /** Shows a spinner at the end of the box. */
  isBusy: boolean
  /** Name of the close button. Touch screens show it; elsewhere only screen readers find it. */
  closeLabel: string
}

/** The search box across the top of the dialog. It keeps focus the whole time, so typing always works. */
export function QuickOpenSearch({ isBusy, closeLabel, ...inputProps }: QuickOpenSearchProps) {
  return (
    <div className="relative shrink-0 border-b">
      <Search
        aria-hidden
        className="pointer-events-none absolute start-5 top-1/2 size-5 -translate-y-1/2 text-muted-foreground"
      />
      <input
        {...inputProps}
        role="combobox"
        aria-autocomplete="list"
        autoComplete="off"
        autoCorrect="off"
        spellCheck={false}
        enterKeyHint="go"
        className="h-16 w-full bg-transparent ps-13 pe-13 text-lg outline-none placeholder:text-muted-foreground pointer-coarse:pe-24"
      />
      {isBusy && (
        <Loader2
          aria-hidden
          className="pointer-events-none absolute end-5 top-1/2 size-5 -translate-y-1/2 animate-spin text-muted-foreground motion-reduce:animate-none pointer-coarse:end-16"
        />
      )}
      <DialogClose asChild>
        <Button
          type="button"
          variant="ghost"
          size="icon-lg"
          tabIndex={-1}
          aria-label={closeLabel}
          className="absolute end-2.5 top-1/2 size-11 -translate-y-1/2 pointer-fine:sr-only"
        >
          <X aria-hidden className="size-5" />
        </Button>
      </DialogClose>
    </div>
  )
}
