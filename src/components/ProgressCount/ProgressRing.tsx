import { Check } from 'lucide-react'

import { cn } from '@/lib/utils'

const RADIUS = { sm: 8, md: 21 }
const BOX = { sm: 20, md: 48 }
const STROKE = { sm: 3, md: 4 }

type Props = { ratio: number; size: 'sm' | 'md'; isDone: boolean; strokeClassName: string; checkClassName: string; text?: string }

/** The drawing inside `ProgressCount`'s ring variant. Decorative: the parent carries the meaning. */
export function ProgressRing({ ratio, size, isDone, strokeClassName, checkClassName, text }: Props) {
  const circle = { cx: BOX[size] / 2, cy: BOX[size] / 2, r: RADIUS[size], strokeWidth: STROKE[size], fill: 'none' }
  return (
    <span aria-hidden className={cn('relative grid shrink-0 place-items-center', size === 'sm' ? 'size-5' : 'size-12')}>
      <svg viewBox={`0 0 ${BOX[size]} ${BOX[size]}`} className="-rotate-90 absolute inset-0 size-full">
        <circle {...circle} className="stroke-muted-foreground/25" />
        {ratio > 0 && (
          <circle
            {...circle}
            pathLength={1}
            strokeDasharray={`${ratio} 1`}
            strokeLinecap={ratio < 1 ? 'round' : 'butt'}
            className={cn('transition-[stroke-dasharray] duration-200 ease-out motion-reduce:transition-none', strokeClassName)}
          />
        )}
      </svg>
      {isDone && <Check className={cn(checkClassName, size === 'sm' ? 'size-2.5 stroke-[4]' : 'size-5 stroke-[3]')} />}
      {!isDone && text != null && (
        <span dir="ltr" className="relative font-semibold text-xs tabular-nums">
          {text}
        </span>
      )}
    </span>
  )
}
