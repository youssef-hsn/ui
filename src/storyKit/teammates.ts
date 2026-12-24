import type { ComboboxFetchInput } from '@/components/Combobox/comboboxTypes'
import type { QuickOpenItem, QuickOpenSource } from '@/components/QuickOpen/quickOpenTypes'

import { createFakeSource, type FakeSourceConfig } from './fakeSource'

export type Teammate = { id: string; name: string; chat: 'none' | 'open' | 'archived' }

const TEAMMATES: Teammate[] = [
  { id: 'teammate-1', name: 'Nadia Rahman', chat: 'open' },
  { id: 'teammate-2', name: 'Tomasz Nowak', chat: 'none' },
  { id: 'teammate-3', name: 'Priya Nair', chat: 'archived' },
  { id: 'teammate-4', name: 'Lucas Meyer', chat: 'open' },
  { id: 'teammate-5', name: 'Amara Okafor', chat: 'none' },
  { id: 'teammate-6', name: 'Jonas Lindqvist', chat: 'none' },
  { id: 'teammate-7', name: 'Mei Tanaka', chat: 'open' },
  { id: 'teammate-8', name: 'Sofia Alvarez', chat: 'none' },
]

/** A fresh copy of the synthetic team, for a story that changes it. */
export function makeTeammates(): Teammate[] {
  return [...TEAMMATES]
}

const CHAT_ACTIONS: Record<Teammate['chat'], string> = {
  none: 'Start chat',
  open: 'Open chat',
  archived: 'Reopen chat',
}

/** The first letters of the first two words, for an avatar. */
export function initialsOf(name: string): string {
  return name
    .split(' ')
    .slice(0, 2)
    .map((word) => word.charAt(0))
    .join('')
}

const teammateToItem = (teammate: Teammate): QuickOpenItem => ({
  id: teammate.id,
  label: teammate.name,
  description: teammate.chat === 'archived' ? 'You archived your earlier chat' : undefined,
  icon: initialsOf(teammate.name),
  actionLabel: CHAT_ACTIONS[teammate.chat],
})

export type TeammateSourceConfig = Pick<FakeSourceConfig<Teammate>, 'latencyMs' | 'failWith'> & {
  teammates?: Teammate[]
  onFetch?: (input: ComboboxFetchInput) => void
}

/** Synthetic teammates, each with no chat yet, an open one, or an archived one. */
export function createTeammateSource({
  teammates = TEAMMATES,
  onFetch,
  ...behavior
}: TeammateSourceConfig = {}): QuickOpenSource<Teammate> {
  const source = createFakeSource({
    key: ['teammates'],
    items: () => teammates,
    toOption: (teammate) => ({ value: teammate.id, label: teammate.name }),
    searchText: (teammate) => teammate.name,
    ...behavior,
  })
  return {
    queryKey: source.queryKey,
    fetchPage: (input) => {
      onFetch?.(input)
      return source.fetchPage(input)
    },
    toItem: teammateToItem,
  }
}
