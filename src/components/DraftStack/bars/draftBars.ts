import type { ComponentType } from 'react'

import { BreadcrumbDraftBar } from './BreadcrumbDraftBar'
import type { DraftBarProps, DraftBarVariant } from './draftBarTypes'
import { LayersDraftBar } from './LayersDraftBar'
import { NumberedDraftBar } from './NumberedDraftBar'
import { TabsDraftBar } from './TabsDraftBar'

/** Each bar style and how much vertical room (in rem) it needs above the card. */
export const DRAFT_BARS: Record<DraftBarVariant, { Bar: ComponentType<DraftBarProps>; reserveRem: (draftCount: number) => number }> = {
  numbered: { Bar: NumberedDraftBar, reserveRem: () => 3.5 },
  tabs: { Bar: TabsDraftBar, reserveRem: () => 2.5 },
  breadcrumb: { Bar: BreadcrumbDraftBar, reserveRem: () => 3.5 },
  layers: { Bar: LayersDraftBar, reserveRem: (draftCount) => 0.75 + Math.min(draftCount - 1, 3) * 1.75 },
}
