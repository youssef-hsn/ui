import { ArrowLeft } from 'lucide-react'
import { cloneElement, type ReactElement, type ReactNode, useLayoutEffect, useRef, useState } from 'react'

import type { RowAction } from '@/components/RowActions/rowActionTypes'
import { cn } from '@/lib/utils'

import { barRoomFor } from './barRoom'
import { RecordAside } from './RecordAside'
import { RecordBar } from './RecordBar'
import { DEFAULT_RECORD_PAGE_LABELS, type RecordPageLabels } from './recordPageLabels'
import { useElementWidth } from './useElementWidth'
import { useIsOutOfView } from './useIsOutOfView'

export interface RecordPageProps {
  /** The record's name. Shown in full under the back link and, once it scrolls away, truncated in the sticky bar. */
  title: string
  /** `2` when an app bar already holds the page's `h1`. Sections below should then use level 3. */
  headingLevel?: 1 | 2
  /** The record's code, or one short line, under the title. */
  detail?: ReactNode
  /** An empty link to the list with its text as children, such as `<a href="/products">Products</a>`. */
  back?: ReactElement
  /** A `StatusChip`. In the sticky bar when the page is wide enough, otherwise on its own line under it. */
  status?: ReactNode
  /** The one filled button. Leave out when this person may not do it. */
  primary?: RowAction
  /** The other actions, most used first. As many as fit stay beside the primary and the rest go into the More menu. */
  actions?: readonly RowAction[]
  /** A banner under the bar, such as "This product is archived". */
  notice?: ReactNode
  /** The wide column: linked records and other lists. */
  children: ReactNode
  /** The facts column, usually a `RecordFacts`. */
  aside?: ReactNode
  /** The facts column's heading, such as "Product details". Needed with `aside`. */
  asideLabel?: string
  /** Full width below everything, usually the history. */
  footer?: ReactNode
  /** Overrides for any user-facing string. */
  labels?: Partial<RecordPageLabels>
  /** Classes for the page. */
  className?: string
}

const PAGE_PADDING = 'px-4 @2xl:px-6'
const CLEAR_OF_BAR =
  '[&_:is(a,button,input,textarea,select,h2,h3,[tabindex])]:scroll-mt-[calc(var(--record-bar-top,0px)+4.5rem)]'

/** The page for one record: a header that scrolls, a sticky bar with the status and every action, a wide column, a facts column, and the history below. */
export function RecordPage({
  title,
  headingLevel = 1,
  detail,
  back,
  status,
  primary,
  actions = [],
  notice,
  children,
  aside,
  asideLabel,
  footer,
  labels: labelOverrides,
  className,
}: RecordPageProps) {
  const labels = { ...DEFAULT_RECORD_PAGE_LABELS, ...labelOverrides }
  const pageRef = useRef<HTMLDivElement>(null)
  const headingRef = useRef<HTMLHeadingElement>(null)
  const barRef = useRef<HTMLDivElement>(null)
  const widthRem = useElementWidth(pageRef)
  const room = barRoomFor(widthRem ?? Number.POSITIVE_INFINITY)
  const [barTopPx, setBarTopPx] = useState(0)
  const isTitleOutOfView = useIsOutOfView(headingRef, barTopPx)

  useLayoutEffect(() => {
    const bar = barRef.current
    if (bar == null) return
    setBarTopPx(Number.parseFloat(getComputedStyle(bar).top) || 0)
  }, [widthRem])

  const Heading = `h${headingLevel}` as const
  const backProps = back?.props as { children?: ReactNode } | undefined

  return (
    <div ref={pageRef} data-slot="record-page" className={cn('@container w-full', className)}>
      <div className={cn('grid gap-2 pt-6 pb-4', PAGE_PADDING)}>
        {back != null &&
          cloneElement(
            back as ReactElement<{ className?: string; children?: ReactNode }>,
            {
              className:
                'inline-flex min-h-9 items-center gap-1.5 justify-self-start rounded-md text-muted-foreground text-sm outline-none hover:text-foreground focus-visible:ring-[3px] focus-visible:ring-ring/50',
            },
            <>
              <ArrowLeft aria-hidden className="size-4 rtl:rotate-180" />
              {backProps?.children}
            </>,
          )}
        <Heading ref={headingRef} className="wrap-anywhere font-semibold text-2xl">
          {title}
        </Heading>
        {detail != null && <div className="wrap-anywhere text-muted-foreground">{detail}</div>}
      </div>
      <RecordBar
        title={title}
        status={status}
        primary={primary}
        actions={actions}
        room={room}
        isNameShown={isTitleOutOfView}
        labels={labels}
        barRef={barRef}
      />
      {!room.isStatusInBar && status != null && <div className={cn('pt-4', PAGE_PADDING)}>{status}</div>}
      {notice != null && <div className={cn('pt-4', PAGE_PADDING)}>{notice}</div>}
      <div className={cn('grid gap-8 py-6', aside != null && '@3xl:grid-cols-[minmax(0,1fr)_17rem]', PAGE_PADDING)}>
        <div data-slot="record-main" className={cn('grid min-w-0 content-start gap-8', CLEAR_OF_BAR)}>
          {children}
        </div>
        {aside != null && (
          <RecordAside label={asideLabel} level={headingLevel === 1 ? 2 : 3}>
            {aside}
          </RecordAside>
        )}
      </div>
      {footer != null && (
        <div data-slot="record-footer" className={cn('pb-8', CLEAR_OF_BAR, PAGE_PADDING)}>
          {footer}
        </div>
      )}
    </div>
  )
}
