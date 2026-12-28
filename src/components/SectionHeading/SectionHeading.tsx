import type { ReactNode, Ref } from 'react'

export interface SectionHeadingProps {
  /** The heading's id, for `aria-labelledby` on the section. */
  id?: string
  /** The heading text. */
  title: string
  /** The heading level that fits the page outline. */
  level?: 2 | 3
  /** How many things the section holds, shown muted after the title. */
  count?: number
  /** One control at the inline end, such as an Add button. */
  action?: ReactNode
  /** A ref for moving focus to the heading, such as after removing the row that had it. */
  headingRef?: Ref<HTMLHeadingElement>
}

/** A section's heading with an optional count and one control at the end. */
export function SectionHeading({ id, title, level = 2, count, action, headingRef }: SectionHeadingProps) {
  const Heading = `h${level}` as const
  return (
    <div className="flex min-h-9 flex-wrap items-center justify-between gap-x-4 gap-y-2">
      <Heading
        id={id}
        ref={headingRef}
        tabIndex={headingRef == null ? undefined : -1}
        className="wrap-anywhere min-w-0 rounded-sm font-semibold text-lg outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50"
      >
        {title}
        {count != null && (
          <>
            {' '}
            <span className="font-normal text-muted-foreground tabular-nums">{count}</span>
          </>
        )}
      </Heading>
      {action}
    </div>
  )
}
