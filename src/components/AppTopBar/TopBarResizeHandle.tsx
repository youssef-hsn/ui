import type { ComponentProps } from 'react'

import { TOP_BAR_COLLAPSED_PX, TOP_BAR_EXPANDED_PX } from './snapResize'

export interface TopBarResizeHandleProps extends ComponentProps<'div'> {
  /** The current height in px, announced as the splitter value. */
  height: number
  /** The splitter's accessible name. */
  label: string
}

/** The keyboard-operable splitter on the top bar's bottom edge, with a grip that shows on hover and focus. */
export function TopBarResizeHandle({ height, label, ...props }: TopBarResizeHandleProps) {
  return (
    <div
      role="separator"
      aria-label={label}
      aria-orientation="horizontal"
      aria-valuemin={TOP_BAR_COLLAPSED_PX}
      aria-valuemax={TOP_BAR_EXPANDED_PX}
      aria-valuenow={Math.round(height)}
      tabIndex={0}
      className="group absolute inset-x-0 bottom-0 flex h-3 translate-y-1/2 cursor-row-resize touch-none items-center justify-center outline-none"
      {...props}
    >
      <span className="h-1 w-10 rounded-full bg-border opacity-0 transition-opacity duration-150 ease-out group-hover:opacity-100 group-focus-visible:opacity-100 group-focus-visible:ring-[3px] group-focus-visible:ring-ring/50 group-active:opacity-100 motion-reduce:transition-none pointer-coarse:opacity-60" />
    </div>
  )
}
