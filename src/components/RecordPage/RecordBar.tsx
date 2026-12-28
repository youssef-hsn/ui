import type { ReactNode, Ref } from 'react'

import { RowActions } from '@/components/RowActions/RowActions'
import type { RowAction } from '@/components/RowActions/rowActionTypes'
import { cn } from '@/lib/utils'

import type { BarRoom } from './barRoom'
import { PrimaryAction } from './PrimaryAction'
import type { RecordPageLabels } from './recordPageLabels'

type Props = {
  title: string
  status?: ReactNode
  primary?: RowAction
  actions: readonly RowAction[]
  room: BarRoom
  isNameShown: boolean
  labels: RecordPageLabels
  barRef: Ref<HTMLDivElement>
}

/** The sticky bar: status, the record's name once its heading has scrolled away, and the actions at the inline end. */
export function RecordBar({ title, status, primary, actions, room, isNameShown, labels, barRef }: Props) {
  return (
    <div
      ref={barRef}
      data-slot="record-bar"
      className="z-10 border-b bg-background [@media_screen_and_(min-height:32rem)]:sticky [@media_screen_and_(min-height:32rem)]:top-[var(--record-bar-top,0px)]"
    >
      <div className="flex h-14 items-center gap-3 px-4 @2xl:px-6">
        {room.isStatusInBar && status != null && <div className="shrink-0">{status}</div>}
        <span
          aria-hidden
          className={cn(
            'min-w-0 flex-1 truncate font-medium transition-opacity duration-200 ease-out motion-reduce:transition-none',
            isNameShown ? 'opacity-100' : 'opacity-0',
          )}
        >
          {title}
        </span>
        <div className="flex min-w-0 items-center gap-2">
          <RowActions
            label={labels.actions(title)}
            actions={actions}
            display={room.isTight ? 'hybrid' : undefined}
            maxInline={room.isTight ? 0 : room.maxBeside}
          />
          {primary != null && <PrimaryAction action={primary} />}
        </div>
      </div>
    </div>
  )
}
