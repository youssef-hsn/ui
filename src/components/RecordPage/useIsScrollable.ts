import { type RefObject, useLayoutEffect, useState } from 'react'

/** Whether the element's content is taller than its box. Watches the element and `contentRef` so it follows window height and content. */
export function useIsScrollable(ref: RefObject<HTMLElement | null>, contentRef: RefObject<HTMLElement | null>): boolean {
  const [isScrollable, setIsScrollable] = useState(false)

  useLayoutEffect(() => {
    const element = ref.current
    const content = contentRef.current
    if (element == null || content == null) return
    const update = () => setIsScrollable(element.scrollHeight > element.clientHeight)
    update()
    const observer = new ResizeObserver(update)
    observer.observe(element)
    observer.observe(content)
    return () => observer.disconnect()
  }, [ref, contentRef])

  return isScrollable
}
