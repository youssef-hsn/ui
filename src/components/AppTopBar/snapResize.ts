export const TOP_BAR_COLLAPSED_PX = 56
export const TOP_BAR_EXPANDED_PX = 88

const BASE_FONT_PX = 16
const SNAP_MIDPOINT_PX = (TOP_BAR_COLLAPSED_PX + TOP_BAR_EXPANDED_PX) / 2

/** Keeps a dragged height between the collapsed and expanded heights. */
export function clampTopBarHeight(px: number): number {
  return Math.min(Math.max(px, TOP_BAR_COLLAPSED_PX), TOP_BAR_EXPANDED_PX)
}

/** Whether releasing at `px` snaps to the expanded height. */
export function snapsExpanded(px: number): boolean {
  return px >= SNAP_MIDPOINT_PX
}

/** The resting height for an expanded or collapsed bar. */
export function topBarHeight(isExpanded: boolean): number {
  return isExpanded ? TOP_BAR_EXPANDED_PX : TOP_BAR_COLLAPSED_PX
}

/** The snap target a key press on the resize handle asks for, or `null` for keys it ignores. */
export function keyToExpanded(key: string, isExpanded: boolean): boolean | null {
  if (key === 'ArrowDown') return true
  if (key === 'ArrowUp') return false
  if (key === 'Enter' || key === ' ') return !isExpanded
  return null
}

/** The root font size relative to 16 px, so pointer deltas track enlarged text. */
export function rootFontScale(): number {
  if (typeof document === 'undefined') return 1
  const px = Number.parseFloat(getComputedStyle(document.documentElement).fontSize)
  return Number.isFinite(px) && px > 0 ? px / BASE_FONT_PX : 1
}
