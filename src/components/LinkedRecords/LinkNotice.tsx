import { CircleAlert, Loader2 } from 'lucide-react'
import type { Ref } from 'react'

import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils'

export interface LinkNoticeProps {
  /** `status` for a result, `alert` for a failure. A result needs a live region around this line that is already on the page. */
  tone: 'status' | 'alert'
  /** What happened, in a sentence. */
  message: string
  /** Text of the Undo button. Leave it out when there is nothing to undo. */
  undoLabel?: string
  /** The undo is going through: the button keeps focus and ignores presses. */
  isUndoing?: boolean
  /** Called when Undo is pressed. */
  onUndo?: () => void
  /** A ref to the line, to tell whether focus is inside it. */
  ref?: Ref<HTMLDivElement>
}

/** The one line under the heading that says how the last change went, with Undo after an add. */
export function LinkNotice({ tone, message, undoLabel, isUndoing = false, onUndo, ref }: LinkNoticeProps) {
  return (
    <div ref={ref} className="flex min-h-8 flex-wrap items-center gap-x-2 gap-y-1 pt-2 text-sm">
      {tone === 'alert' && <CircleAlert aria-hidden className="size-4 shrink-0 text-destructive" />}
      <p role={tone === 'alert' ? 'alert' : undefined} className="wrap-anywhere min-w-0">
        {message}
      </p>
      {undoLabel != null && (
        <Button
          type="button"
          variant="ghost"
          size="sm"
          aria-disabled={isUndoing || undefined}
          aria-busy={isUndoing || undefined}
          onClick={isUndoing ? undefined : onUndo}
          className={cn('text-primary-deep', isUndoing && 'cursor-not-allowed opacity-50')}
        >
          {isUndoing && <Loader2 aria-hidden className="animate-spin motion-reduce:animate-none" />}
          {undoLabel}
        </Button>
      )}
    </div>
  )
}
