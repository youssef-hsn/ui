import type { Decorator } from '@storybook/react-vite'
import { type ReactNode, useState } from 'react'

import { useDraftActions, useDraftCount } from '@/components/DraftStack/draftStackContext'
import { DraftStackProvider } from '@/components/DraftStack/DraftStackProvider'
import { useOpenDraft } from '@/components/DraftStack/useOpenDraft'
import { Button } from '@/components/ui/button'

import { NameForm, OrderForm } from './demoForms'

function WorkspacePage({ onSubmitDraft, notice }: { onSubmitDraft?: (title: string) => void; notice: string }) {
  const openDraft = useOpenDraft()
  const { restore } = useDraftActions()
  const count = useDraftCount()

  const openNameForm = (title: string, childTitles: string[] = []) =>
    openDraft({
      title,
      render: (close) => <NameForm title={title} childTitles={childTitles} onSubmit={onSubmitDraft} onClose={close} />,
    })

  return (
    <main className="grid gap-4 p-6">
      <div className="flex flex-wrap gap-2">
        <Button type="button" onClick={() => openNameForm('New order', ['New customer', 'New city'])}>
          New order
        </Button>
        <Button type="button" variant="outline" onClick={() => openNameForm('New task')}>
          New task
        </Button>
        <Button
          type="button"
          variant="outline"
          onClick={() =>
            openDraft({ title: 'New order', render: (close) => <OrderForm open onClose={close} /> })
          }
        >
          Order with pickers
        </Button>
        <Button type="button" variant="outline" onClick={() => openDraft({ title: 'Gated', render: () => null })}>
          Open gated draft
        </Button>
        <Button type="button" variant="ghost" onClick={restore}>
          Resume drafts
        </Button>
      </div>
      <p className="text-muted-foreground text-sm">Drafts: {count}</p>
      <p role="status" className="text-muted-foreground text-sm">
        {notice}
      </p>
    </main>
  )
}

/** A draft-enabled page for stories: a provider, buttons that open drafts, a draft count, and an eviction notice. */
export function DraftWorkspace({
  limit,
  onSubmitDraft,
  header,
  children,
}: {
  limit?: number
  onSubmitDraft?: (title: string) => void
  header?: ReactNode
  children: ReactNode
}) {
  const [notice, setNotice] = useState('')
  return (
    <DraftStackProvider
      limit={limit}
      onEvict={(draft) => setNotice(`“${draft.meta?.title ?? 'Untitled draft'}” was discarded`)}
    >
      {header}
      <WorkspacePage onSubmitDraft={onSubmitDraft} notice={notice} />
      {children}
    </DraftStackProvider>
  )
}

/** Wraps a story in a `DraftWorkspace`, reading `args.limit` and `args.onSubmitDraft`. */
export const withDraftWorkspace: Decorator = (Story, context) => (
  <DraftWorkspace
    limit={context.args.limit as number | undefined}
    onSubmitDraft={context.args.onSubmitDraft as ((title: string) => void) | undefined}
  >
    <Story />
  </DraftWorkspace>
)
