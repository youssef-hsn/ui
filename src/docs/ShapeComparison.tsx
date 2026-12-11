import type { ReactNode } from 'react'

import { Avatar, AvatarFallback } from '@/components/ui/avatar'
import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils'

import { cornerInset, roundedSquarePath } from './superellipse'

const DIAGRAM_SIZE = 240
const DIAGRAM_RADIUS = 72
const ROUND_K = 1
const SQUIRCLE_K = 2

const supportsSquircle = () =>
  typeof CSS !== 'undefined' && CSS.supports('corner-shape', 'squircle')

function Pair({ label, round, squircle }: { label: string; round: ReactNode; squircle: ReactNode }) {
  return (
    <figure className="flex flex-col items-center gap-3">
      <div className="flex items-center gap-4">
        {round}
        {squircle}
      </div>
      <figcaption className="text-sm text-muted-foreground">{label}</figcaption>
    </figure>
  )
}

/** Compares circular and squircle corners: an SVG overlay that renders everywhere, plus live elements drawn by the browser's `corner-shape`. */
export function ShapeComparison() {
  const roundInset = Math.round(cornerInset(DIAGRAM_RADIUS, ROUND_K))
  const squircleInset = Math.round(cornerInset(DIAGRAM_RADIUS, SQUIRCLE_K))
  const cardClass = 'flex size-24 items-center justify-center rounded-xl border bg-card text-sm shadow-sm'
  const chipClass = 'inline-flex h-9 items-center rounded-full bg-secondary px-4 text-sm font-medium text-secondary-foreground'

  return (
    <div className="flex flex-col items-center gap-8 p-6">
      <figure className="flex flex-col items-center gap-3">
        <svg
          width={DIAGRAM_SIZE}
          height={DIAGRAM_SIZE}
          viewBox={`0 0 ${DIAGRAM_SIZE} ${DIAGRAM_SIZE}`}
          role="img"
          aria-label="A circular corner outline drawn over a squircle corner outline of the same radius"
          className="overflow-visible"
        >
          <path
            d={roundedSquarePath(DIAGRAM_SIZE, DIAGRAM_RADIUS, SQUIRCLE_K)}
            className="fill-primary/10 stroke-primary"
            strokeWidth={2}
          />
          <path
            d={roundedSquarePath(DIAGRAM_SIZE, DIAGRAM_RADIUS, ROUND_K)}
            className="fill-none stroke-muted-foreground"
            strokeWidth={1.5}
            strokeDasharray="6 5"
          />
        </svg>
        <figcaption className="max-w-sm text-center text-sm text-muted-foreground">
          Radius {DIAGRAM_RADIUS}px. Dashed: circular, {roundInset}px in at 45°. Solid: squircle, {squircleInset}px in
          at 45°.
        </figcaption>
      </figure>

      {!supportsSquircle() && (
        <p className="rounded-lg bg-muted px-4 py-2.5 text-sm text-muted-foreground">
          This browser draws circular corners. The outline above shows the intended shape.
        </p>
      )}

      <div className="flex flex-wrap items-end justify-center gap-10">
        <Pair
          label="Card"
          round={
            <div data-testid="round-card" className={cn(cardClass, 'corner-round')}>
              Round
            </div>
          }
          squircle={
            <div data-testid="squircle-card" className={cardClass}>
              Squircle
            </div>
          }
        />
        <Pair
          label="Button"
          round={<Button className="corner-round rounded-full">Round</Button>}
          squircle={<Button className="rounded-full">Squircle</Button>}
        />
        <Pair
          label="Avatar"
          round={
            <Avatar className="corner-round size-12">
              <AvatarFallback>RD</AvatarFallback>
            </Avatar>
          }
          squircle={
            <Avatar className="size-12">
              <AvatarFallback>SQ</AvatarFallback>
            </Avatar>
          }
        />
        <Pair
          label="Chip"
          round={<span className={cn(chipClass, 'corner-round')}>Round</span>}
          squircle={<span className={chipClass}>Squircle</span>}
        />
      </div>
    </div>
  )
}
