/** How full the count is, from 0 to 1. Empty totals, negatives, and overshoots stay in range. */
export function progressRatio(value: number, total: number): number {
  if (!(total > 0) || !(value > 0)) return 0
  return Math.min(value / total, 1)
}

/** Whether everything is done. Nothing out of nothing is not. */
export function isComplete(value: number, total: number): boolean {
  return total > 0 && value >= total
}

/** How many of `total` marks to fill. */
export function filledMarks(value: number, total: number): number {
  return Math.max(0, Math.min(Math.floor(value), total))
}
