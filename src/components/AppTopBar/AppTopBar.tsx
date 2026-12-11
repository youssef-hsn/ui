import { type ReactNode, useId, useState } from 'react'

import { cn } from '@/lib/utils'

import { DEFAULT_APP_TOP_BAR_LABELS, type AppTopBarLabels } from './appTopBarLabels'
import { topBarHeight } from './snapResize'
import { TopBarResizeHandle } from './TopBarResizeHandle'
import { TopBarTitle } from './TopBarTitle'
import { useSnapResize } from './useSnapResize'

export type { AppTopBarLabels } from './appTopBarLabels'

export interface AppTopBarProps {
  /** The page title, rendered as the page's `h1`. */
  title: string
  /** A one-line description the user can reveal. Without it, the bar has no splitter or info button. */
  subtitle?: string
  /** Controls whether the description shows. */
  isExpanded?: boolean
  /** The initial state when uncontrolled. */
  defaultExpanded?: boolean
  /** Called when the user expands or collapses the description. */
  onExpandedChange?: (isExpanded: boolean) => void
  /** Content at the inline start, such as a sidebar toggle. */
  start?: ReactNode
  /** Content at the inline end, such as a view switcher and the draft tray. */
  end?: ReactNode
  /** Overrides for any user-facing string. */
  labels?: Partial<AppTopBarLabels>
  /** Classes for the header. */
  className?: string
}

/** A page header with a title, a description revealed by dragging the bottom edge or the info button, and slots at both ends. */
export function AppTopBar({
  title,
  subtitle,
  isExpanded: controlledExpanded,
  defaultExpanded = false,
  onExpandedChange,
  start,
  end,
  labels: labelOverrides,
  className,
}: AppTopBarProps) {
  const labels = { ...DEFAULT_APP_TOP_BAR_LABELS, ...labelOverrides }
  const subtitleID = useId()
  const [localExpanded, setLocalExpanded] = useState(defaultExpanded)
  const hasSubtitle = subtitle != null
  const isExpanded = hasSubtitle && (controlledExpanded ?? localExpanded)

  const setExpanded = (next: boolean) => {
    if (next === isExpanded) return
    setLocalExpanded(next)
    onExpandedChange?.(next)
  }

  const { dragHeight, handleProps } = useSnapResize({ isExpanded, onSnap: setExpanded })
  const height = dragHeight ?? topBarHeight(isExpanded)

  return (
    <header
      data-dragging={dragHeight != null || undefined}
      style={{ height: `${height / 16}rem` }}
      className={cn(
        'relative flex shrink-0 flex-col overflow-hidden border-b bg-background px-4 transition-[height] duration-200 ease-out data-dragging:transition-none motion-reduce:transition-none',
        className,
      )}
    >
      <div className="flex h-14 shrink-0 items-center gap-3">
        {start}
        <TopBarTitle
          title={title}
          subtitle={subtitle}
          subtitleID={subtitleID}
          isExpanded={isExpanded}
          onToggle={() => setExpanded(!isExpanded)}
          labels={labels}
        />
        {end != null && <div className="ms-auto flex shrink-0 items-center gap-2">{end}</div>}
      </div>
      {hasSubtitle && (
        <>
          <p
            id={subtitleID}
            inert={!isExpanded}
            aria-hidden={!isExpanded || undefined}
            className={cn(
              '-mt-2 truncate text-muted-foreground text-sm transition-opacity duration-200 ease-out motion-reduce:transition-none',
              isExpanded || dragHeight != null ? 'opacity-100' : 'opacity-0',
            )}
          >
            {subtitle}
          </p>
          <TopBarResizeHandle height={height} label={labels.resize} {...handleProps} />
        </>
      )}
    </header>
  )
}
