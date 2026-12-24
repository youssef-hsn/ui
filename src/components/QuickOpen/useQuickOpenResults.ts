import { keepPreviousData, useQuery } from '@tanstack/react-query'

import { useDebouncedValue } from '@/hooks/useDebouncedValue'
import { getErrorMessage } from '@/lib/errorMessage'

import type { QuickOpenItem, QuickOpenSource } from './quickOpenTypes'

export const RESULT_LIMIT = 5
const SEARCH_DEBOUNCE_MS = 200

/** A record next to the row that shows it. */
export type QuickOpenResult<T> = { record: T; item: QuickOpenItem }

/** The best matches for what is typed. `isCurrent` is false while the rows still belong to an earlier search. */
export function useQuickOpenResults<T>(source: QuickOpenSource<T>, searchText: string) {
  const typedTerm = searchText.trim()
  const searchTerm = useDebouncedValue(typedTerm, SEARCH_DEBOUNCE_MS)
  const query = useQuery({
    queryKey: [...source.queryKey, 'quickOpen', { searchTerm }],
    queryFn: ({ signal }) => source.fetchPage({ page: 1, pageSize: RESULT_LIMIT, searchTerm, signal }),
    placeholderData: keepPreviousData,
  })
  const isCurrent = typedTerm === searchTerm && !query.isPlaceholderData
  const records = query.data?.items.slice(0, RESULT_LIMIT) ?? []

  return {
    results: records.map((record): QuickOpenResult<T> => ({ record, item: source.toItem(record) })),
    searchTerm,
    isCurrent,
    isLoading: query.isPending,
    isBusy: !isCurrent || query.isFetching,
    error: query.isLoadingError ? getErrorMessage(query.error) : undefined,
    retry: () => void query.refetch(),
  }
}
