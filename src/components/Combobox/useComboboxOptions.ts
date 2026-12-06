import { hashKey, useInfiniteQuery } from '@tanstack/react-query'
import { useMemo } from 'react'

import { getErrorMessage } from '@/lib/errorMessage'

import { COMBOBOX_PAGE_SIZE, type ComboboxOption, type ComboboxSource } from './comboboxTypes'

const STALE_TIME_MS = 5 * 60_000

/** Everything the presentational combobox needs from a paged server search. */
export type ComboboxOptionsResult = {
  options: ComboboxOption[]
  totalCount: number
  hasMore: boolean
  loadMore: () => void
  isLoading: boolean
  isLoadingMore: boolean
  isRefreshing: boolean
  error?: string
  retry: () => void
}

/** Paged, cached, cancellable search over a source. Keeps previous results while typing, but never across a scope change. */
export function useComboboxOptions<T>(
  source: ComboboxSource<T>,
  searchTerm: string,
  pageSize: number = COMBOBOX_PAGE_SIZE,
): ComboboxOptionsResult {
  const enabled = source.enabled ?? true
  const scopeHash = hashKey(source.queryKey)
  const query = useInfiniteQuery({
    queryKey: [...source.queryKey, { searchTerm, pageSize }],
    queryFn: ({ pageParam, signal }) => source.fetchPage({ page: pageParam, pageSize, searchTerm, signal }),
    initialPageParam: 1,
    getNextPageParam: (last) => (last.page < last.pageCount ? last.page + 1 : undefined),
    enabled,
    staleTime: STALE_TIME_MS,
    placeholderData: (previous, previousQuery) =>
      previousQuery != null && hashKey(previousQuery.queryKey.slice(0, -1)) === scopeHash ? previous : undefined,
  })

  const { toOption } = source
  const pages = query.data?.pages
  const options = useMemo(() => pages?.flatMap((page) => page.items.map(toOption)) ?? [], [pages, toOption])

  return {
    options,
    totalCount: pages?.at(-1)?.total ?? 0,
    hasMore: query.hasNextPage,
    loadMore: () => {
      if (query.hasNextPage && !query.isFetchingNextPage) void query.fetchNextPage()
    },
    isLoading: enabled && query.isPending,
    isLoadingMore: query.isFetchingNextPage,
    isRefreshing: query.isPlaceholderData && query.isFetching,
    error: query.error != null ? getErrorMessage(query.error) : undefined,
    retry: () => void query.refetch(),
  }
}
