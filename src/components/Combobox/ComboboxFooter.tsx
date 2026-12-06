import { ArrowDown, Loader2, Plus } from 'lucide-react'
import type { ReactNode } from 'react'

import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils'

import type { ComboboxFooterAction } from './comboboxTypes'

export interface ComboboxFooterProps {
  /** Label for loading the next page, or `undefined` when there is no next page. */
  loadMoreLabel?: string
  /** Shows a spinner on the load-more button. */
  isLoadingMore: boolean
  /** Loads the next page. */
  onLoadMore?: () => void
  /** Label for inline create, or `undefined` when create is off. */
  createLabel?: string
  /** Starts inline create. */
  onCreate: () => void
  /** A secondary action, such as "Manage warehouses". */
  footerAction?: ComboboxFooterAction
  /** Runs the secondary action. */
  onFooterAction: () => void
  /** Label shown while the next page loads. */
  loadingMoreLabel: string
}

function FooterButton({ className, onClick, disabled, children }: { className?: string; onClick?: () => void; disabled?: boolean; children: ReactNode }) {
  return (
    <Button
      type="button"
      variant="ghost"
      size="sm"
      disabled={disabled}
      onClick={onClick}
      className={cn('h-9 min-w-0 justify-start font-normal', className)}
    >
      {children}
    </Button>
  )
}

/** The combobox footer: load more and inline create share a row, then the secondary action. */
export function ComboboxFooter({
  loadMoreLabel,
  isLoadingMore,
  onLoadMore,
  createLabel,
  onCreate,
  footerAction,
  onFooterAction,
  loadingMoreLabel,
}: ComboboxFooterProps) {
  const hasLoadMore = loadMoreLabel != null && onLoadMore != null
  const hasCreate = createLabel != null
  if (!hasLoadMore && !hasCreate && footerAction == null) return null

  return (
    <div className={cn('grid gap-1 border-t p-1', hasLoadMore && hasCreate && 'grid-cols-2')}>
      {hasLoadMore && (
        <FooterButton disabled={isLoadingMore} onClick={onLoadMore} className="text-muted-foreground">
          {isLoadingMore ? (
            <Loader2 aria-hidden className="size-4 animate-spin motion-reduce:animate-none" />
          ) : (
            <ArrowDown aria-hidden className="size-4" />
          )}
          <span className="truncate">{isLoadingMore ? loadingMoreLabel : loadMoreLabel}</span>
        </FooterButton>
      )}
      {hasCreate && (
        <FooterButton onClick={onCreate} className="text-primary hover:text-primary">
          <Plus aria-hidden className="size-4" />
          <span className="truncate">{createLabel}</span>
        </FooterButton>
      )}
      {footerAction != null && (
        <FooterButton
          onClick={onFooterAction}
          className={cn('text-muted-foreground', hasLoadMore && hasCreate && 'col-span-2')}
        >
          {footerAction.icon}
          <span className="truncate">{footerAction.label}</span>
        </FooterButton>
      )}
    </div>
  )
}
