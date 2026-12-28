import { type ReactNode, useId, useRef } from 'react'

import { SectionHeading } from '@/components/SectionHeading/SectionHeading'

import { useIsScrollable } from './useIsScrollable'

type Props = {
  label?: string
  level: 2 | 3
  children: ReactNode
}

/** The facts column. Sticky beside the wide column and scrolling by itself when taller than the window, so it takes focus only then. */
export function RecordAside({ label, level, children }: Props) {
  const headingID = useId()
  const asideRef = useRef<HTMLElement>(null)
  const contentRef = useRef<HTMLDivElement>(null)
  const isScrollable = useIsScrollable(asideRef, contentRef)

  return (
    <aside
      ref={asideRef}
      aria-labelledby={label == null ? undefined : headingID}
      tabIndex={isScrollable ? 0 : undefined}
      className="rounded-xl border bg-card text-card-foreground outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50 @3xl:self-start @3xl:[@media_screen_and_(min-height:32rem)]:sticky @3xl:[@media_screen_and_(min-height:32rem)]:top-[calc(var(--record-bar-top,0px)+4.5rem)] @3xl:[@media_screen_and_(min-height:32rem)]:max-h-[calc(var(--record-view-height,100svh)-var(--record-bar-top,0px)-5.5rem)] @3xl:[@media_screen_and_(min-height:32rem)]:overflow-y-auto"
    >
      <div ref={contentRef} className="grid gap-4 p-5">
        {label != null && <SectionHeading id={headingID} title={label} level={level} />}
        {children}
      </div>
    </aside>
  )
}
