/** What the sticky bar has room for at the page's own width. */
export type BarRoom = {
  /** The status sits in the bar; otherwise it takes its own line under it. */
  isStatusInBar: boolean
  /** How many actions may stay beside the primary one. The rest go into the More menu. */
  maxBeside: number
  /** Too narrow for text beside the primary: every other action goes into the menu. */
  isTight: boolean
}

const STATUS_IN_BAR_REM = 40
const ONE_BESIDE_REM = 52
const TWO_BESIDE_REM = 64

/** How much fits in the bar at a width in rem, so a page in a narrow pane or at large text adapts like a phone. */
export function barRoomFor(widthRem: number): BarRoom {
  const isStatusInBar = widthRem >= STATUS_IN_BAR_REM
  if (widthRem >= TWO_BESIDE_REM) return { isStatusInBar, maxBeside: 2, isTight: false }
  if (widthRem >= ONE_BESIDE_REM) return { isStatusInBar, maxBeside: 1, isTight: false }
  return { isStatusInBar, maxBeside: 0, isTight: !isStatusInBar }
}
