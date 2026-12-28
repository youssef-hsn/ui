import { type RefObject, useLayoutEffect, useState } from 'react'

const rootFontSizePx = () => Number.parseFloat(getComputedStyle(document.documentElement).fontSize) || 16

/** The element's own width in rem, measured before first paint and kept current. `null` until measured. */
export function useElementWidth(ref: RefObject<HTMLElement | null>): number | null {
  const [widthRem, setWidthRem] = useState<number | null>(null)

  useLayoutEffect(() => {
    const element = ref.current
    if (element == null) return
    const measure = () => setWidthRem(element.getBoundingClientRect().width / rootFontSizePx())
    measure()
    const resizeObserver = new ResizeObserver(measure)
    resizeObserver.observe(element)
    const fontObserver = new MutationObserver(measure)
    fontObserver.observe(document.documentElement, { attributes: true, attributeFilter: ['style', 'class'] })
    return () => {
      resizeObserver.disconnect()
      fontObserver.disconnect()
    }
  }, [ref])

  return widthRem
}
