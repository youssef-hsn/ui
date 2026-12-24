import { cn } from '@/lib/utils'

import { DEFAULT_PROGRESS_COUNT_LABELS, type ProgressCountLabels } from './progressCountLabels'
import { filledMarks, isComplete, progressRatio } from './progressMath'
import { ProgressRing } from './ProgressRing'

const EMPTY = 'bg-muted-foreground/25 forced-colors:bg-[GrayText]'
const MAX_MARKS = 10
const MAX_RING_TEXT = 5

const TONES = {
  accent: { fill: 'bg-primary forced-colors:bg-[Highlight]', stroke: 'stroke-primary', check: 'text-primary' },
  success: { fill: 'bg-success forced-colors:bg-[Highlight]', stroke: 'stroke-success', check: 'text-success' },
  warning: { fill: 'bg-warning forced-colors:bg-[Highlight]', stroke: 'stroke-warning', check: 'text-warning' },
  danger: { fill: 'bg-destructive forced-colors:bg-[Highlight]', stroke: 'stroke-destructive', check: 'text-destructive' },
}

export type ProgressCountVariant = 'fraction' | 'sentence' | 'ring' | 'bar' | 'dots' | 'blocks'

export interface ProgressCountProps {
  /** How many so far: the X in X / Y. */
  value: number
  /** How many there are: the Y in X / Y. */
  total: number
  /** How to show it. `dots` and `blocks` become a bar above ten, where counting marks stops being useful. */
  variant?: ProgressCountVariant
  /** What is being counted, such as "Items packed". Names the count for screen readers. */
  label?: string
  /** The fill color. Left out, it is blue and turns green when full. */
  tone?: 'accent' | 'success' | 'warning' | 'danger'
  /** The value is a place in a sequence, such as page 5 of 5, so reaching the end does not look finished. */
  isPosition?: boolean
  /** Ring size. `md` has room for the numbers inside. */
  size?: 'sm' | 'md'
  /** Shows the numbers with a ring, bar, dots, or blocks. */
  showValue?: boolean
  /** Overrides for any user-facing string, including number formatting. */
  labels?: Partial<ProgressCountLabels>
  /** Classes for the count. */
  className?: string
}

/** X out of Y, shown as text, a ring, a bar, dots, or blocks. Every variant announces the same thing. */
export function ProgressCount({
  value,
  total,
  variant = 'fraction',
  label,
  tone,
  isPosition = false,
  size = 'sm',
  showValue = true,
  labels: labelOverrides,
  className,
}: ProgressCountProps) {
  const labels = { ...DEFAULT_PROGRESS_COUNT_LABELS, ...labelOverrides }
  const valueText = labels.number(value)
  const totalText = labels.number(total)
  const spoken = labels.spoken(valueText, totalText)
  const isDone = !isPosition && isComplete(value, total)
  const colors = TONES[tone ?? (isDone ? 'success' : 'accent')]

  const fraction = (
    <span dir="ltr" className="shrink-0 whitespace-nowrap text-muted-foreground text-sm tabular-nums">
      <span className="font-semibold text-foreground">{valueText}</span> / {totalText}
    </span>
  )

  if (variant === 'fraction' || variant === 'sentence') {
    const isSentence = variant === 'sentence'
    return (
      <span className={cn('inline-flex', className)}>
        <span aria-hidden>
          {isSentence ? <span dir="auto" className="text-muted-foreground text-sm tabular-nums">{labels.sentence(valueText, totalText)}</span> : fraction}
        </span>
        <span className="sr-only">
          {label != null && `${label}: `}
          {isSentence ? labels.sentence(valueText, totalText) : spoken}
        </span>
      </span>
    )
  }

  const ratio = progressRatio(value, total)
  const isBar = variant === 'bar' || (variant !== 'ring' && total > MAX_MARKS)
  const ringText = `${valueText}/${totalText}`
  const isInsideRing = variant === 'ring' && size === 'md' && ringText.length <= MAX_RING_TEXT

  return (
    <span
      role="progressbar"
      aria-label={label ?? labels.progress}
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={Math.round(ratio * 100)}
      aria-valuetext={spoken}
      className={cn('items-center gap-2', isBar ? 'flex w-full min-w-24' : 'inline-flex', className)}
    >
      {variant === 'ring' && (
        <ProgressRing
          ratio={ratio}
          size={size}
          isDone={isDone && value === total}
          strokeClassName={colors.stroke}
          checkClassName={colors.check}
          text={showValue && isInsideRing ? ringText : undefined}
        />
      )}
      {isBar && (
        <span className={cn('h-2 min-w-8 flex-1 overflow-hidden rounded-full', EMPTY)}>
          <span
            className={cn('block h-full rounded-full transition-[width] duration-200 ease-out motion-reduce:transition-none', colors.fill)}
            style={{ width: `${ratio * 100}%` }}
          />
        </span>
      )}
      {variant !== 'ring' && !isBar && total >= 1 && (
        <span className="inline-flex gap-1">
          {Array.from({ length: Math.floor(total) }, (_, index) => (
            <span
              key={index}
              data-filled={index < filledMarks(value, total)}
              className={cn(
                'transition-colors duration-200 ease-out motion-reduce:transition-none',
                variant === 'dots' ? 'corner-round size-2 rounded-full' : 'h-3 w-2.5 -skew-x-12 rounded-[2px] rtl:skew-x-12',
                index < filledMarks(value, total) ? colors.fill : EMPTY,
              )}
            />
          ))}
        </span>
      )}
      {showValue && !isInsideRing && fraction}
    </span>
  )
}
