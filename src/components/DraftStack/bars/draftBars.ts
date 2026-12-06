import type { ComponentType } from 'react'

import type { DraftBarProps, DraftBarVariant } from './draftBarTypes'
import { NumberedDraftBar } from './NumberedDraftBar'

/** Each bar style and how much vertical room (in rem) it needs above the card. */
export const DRAFT_BARS: Record<DraftBarVariant, { Bar: ComponentType<DraftBarProps>; reserveRem: (draftCount: number) => number }> = {
  numbered: { Bar: NumberedDraftBar, reserveRem: () => 3.5 },
}
