const SAMPLES_PER_CORNER = 24

const round2 = (value: number) => Math.round(value * 100) / 100

/** Distance along each axis from the box corner to the curve's 45° point for `superellipse(k)`. */
export function cornerInset(radius: number, k: number): number {
  return radius * (1 - 2 ** (-1 / 2 ** k))
}

function cornerPoints(cx: number, cy: number, sx: number, sy: number, radius: number, k: number, reverse: boolean) {
  const n = 2 ** k
  const points: Array<[number, number]> = []
  for (let i = 0; i <= SAMPLES_PER_CORNER; i++) {
    const t = (i / SAMPLES_PER_CORNER) * (Math.PI / 2)
    const x = radius * Math.abs(Math.cos(t)) ** (2 / n)
    const y = radius * Math.abs(Math.sin(t)) ** (2 / n)
    points.push([cx + sx * x, cy + sy * y])
  }
  return reverse ? points.reverse() : points
}

/** SVG path `d` for a `size`×`size` square whose corners follow `superellipse(k)`. */
export function roundedSquarePath(size: number, radius: number, k: number): string {
  const r = Math.min(radius, size / 2)
  const far = size - r
  const points = [
    ...cornerPoints(far, r, 1, -1, r, k, false),
    ...cornerPoints(r, r, -1, -1, r, k, true),
    ...cornerPoints(r, far, -1, 1, r, k, false),
    ...cornerPoints(far, far, 1, 1, r, k, true),
  ]
  const [first, ...rest] = points.map(([x, y]) => `${round2(x)} ${round2(y)}`)
  return `M${first} ${rest.map((point) => `L${point}`).join(' ')} Z`
}
