import { type RefObject, useEffect, useState } from 'react'

const SCROLLS = /auto|scroll|overlay/

function closestScroller(element: HTMLElement): HTMLElement | null {
  const { body, documentElement } = element.ownerDocument
  for (let parent = element.parentElement; parent != null && parent !== body && parent !== documentElement; parent = parent.parentElement) {
    if (SCROLLS.test(getComputedStyle(parent).overflowY)) return parent
  }
  return null
}

/** Whether the element has scrolled out above the top of whatever scrolls it, a container or the window. `insetTopPx` moves that edge down. */
export function useIsOutOfView(ref: RefObject<HTMLElement | null>, insetTopPx = 0): boolean {
  const [isOutOfView, setIsOutOfView] = useState(false)

  useEffect(() => {
    const element = ref.current
    if (element == null) return
    const observer = new IntersectionObserver(
      (entries) => {
        const entry = entries.at(-1)
        if (entry == null) return
        setIsOutOfView(!entry.isIntersecting && entry.boundingClientRect.bottom <= (entry.rootBounds?.top ?? 0))
      },
      { root: closestScroller(element), rootMargin: `-${insetTopPx}px 0px 0px 0px` },
    )
    observer.observe(element)
    return () => observer.disconnect()
  }, [ref, insetTopPx])

  return isOutOfView
}
