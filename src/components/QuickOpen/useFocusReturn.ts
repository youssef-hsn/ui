import { type ComponentProps, useRef } from 'react'

import type { DialogContent } from '@/components/ui/dialog'

type FocusHandlers = Pick<ComponentProps<typeof DialogContent>, 'onOpenAutoFocus' | 'onBlur' | 'onCloseAutoFocus'>

/**
 * Handlers that put focus back when a dialog without its own trigger closes; Radix leaves it on the page body.
 * It goes to the opener, or to whatever asked for focus while the dialog held it, such as the button of a closing menu.
 * A destination that already has focus keeps it.
 */
export function useFocusReturn(): FocusHandlers {
  const target = useRef<Element | null>(null)
  return {
    onOpenAutoFocus: () => {
      target.current = document.activeElement
    },
    onBlur: ({ currentTarget, relatedTarget }) => {
      if (relatedTarget != null && !currentTarget.contains(relatedTarget)) target.current = relatedTarget
    },
    onCloseAutoFocus: (event) => {
      event.preventDefault()
      if (document.activeElement !== document.body) return
      if (target.current instanceof HTMLElement) target.current.focus()
    },
  }
}
