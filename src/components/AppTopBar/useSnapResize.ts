import { type ComponentProps, type PointerEvent, useRef, useState } from 'react'

import { clampTopBarHeight, keyToExpanded, rootFontScale, snapsExpanded, topBarHeight } from './snapResize'

type HandleProps = Pick<ComponentProps<'div'>, 'onPointerDown' | 'onPointerMove' | 'onPointerUp' | 'onPointerCancel' | 'onKeyDown'>

/** Drag-to-resize with snapping for the top bar's bottom edge. Uses pointer capture, so no document listeners. */
export function useSnapResize({ isExpanded, onSnap }: { isExpanded: boolean; onSnap: (isExpanded: boolean) => void }): {
  dragHeight: number | null
  handleProps: HandleProps
} {
  const [dragHeight, setDragHeight] = useState<number | null>(null)
  const drag = useRef<{ startY: number; startHeight: number; scale: number } | null>(null)

  const finish = (event: PointerEvent<HTMLDivElement>, shouldSnap: boolean) => {
    if (drag.current == null) return
    event.currentTarget.releasePointerCapture(event.pointerId)
    drag.current = null
    if (shouldSnap && dragHeight != null) onSnap(snapsExpanded(dragHeight))
    setDragHeight(null)
  }

  return {
    dragHeight,
    handleProps: {
      onPointerDown: (event) => {
        event.currentTarget.setPointerCapture(event.pointerId)
        drag.current = { startY: event.clientY, startHeight: topBarHeight(isExpanded), scale: rootFontScale() }
      },
      onPointerMove: (event) => {
        const current = drag.current
        if (current == null) return
        setDragHeight(clampTopBarHeight(current.startHeight + (event.clientY - current.startY) / current.scale))
      },
      onPointerUp: (event) => finish(event, true),
      onPointerCancel: (event) => finish(event, false),
      onKeyDown: (event) => {
        const next = keyToExpanded(event.key, isExpanded)
        if (next == null) return
        event.preventDefault()
        onSnap(next)
      },
    },
  }
}
