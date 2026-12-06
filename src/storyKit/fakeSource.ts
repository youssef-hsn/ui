import type { ComboboxFetchInput, ComboboxOption, ComboboxSource } from '@/components/Combobox/comboboxTypes'
import { normalizeSearchText } from '@/components/Combobox/filterOptions'

const DEFAULT_LATENCY_MS = 200

/** Configures an in-memory, paged, searchable source that behaves like a server. */
export type FakeSourceConfig<T> = {
  key: readonly unknown[]
  items: () => T[]
  toOption: (item: T) => ComboboxOption
  searchText: (item: T) => string
  latencyMs?: number | ((searchTerm: string) => number)
  failWith?: (input: ComboboxFetchInput) => string | undefined
  enabled?: boolean
  blockedBy?: string
}

const abortError = () => new DOMException('Aborted', 'AbortError')

const wait = (ms: number, signal: AbortSignal) =>
  new Promise<void>((resolve, reject) => {
    if (signal.aborted) {
      reject(abortError())
      return
    }
    const timer = setTimeout(() => {
      signal.removeEventListener('abort', onAbort)
      resolve()
    }, ms)
    const onAbort = () => {
      clearTimeout(timer)
      reject(abortError())
    }
    signal.addEventListener('abort', onAbort, { once: true })
  })

/** A `ComboboxSource` over in-memory items with latency, abort, and failure injection, for stories and tests. */
export function createFakeSource<T>(config: FakeSourceConfig<T>): ComboboxSource<T> {
  const latency = (term: string) =>
    typeof config.latencyMs === 'function' ? config.latencyMs(term) : (config.latencyMs ?? DEFAULT_LATENCY_MS)

  return {
    queryKey: config.key,
    toOption: config.toOption,
    enabled: config.enabled,
    blockedBy: config.blockedBy,
    fetchPage: async (input) => {
      await wait(latency(input.searchTerm), input.signal)
      const failure = config.failWith?.(input)
      if (failure != null) throw new Error(failure)
      const term = normalizeSearchText(input.searchTerm)
      const matches = config.items().filter((item) => normalizeSearchText(config.searchText(item)).includes(term))
      const start = (input.page - 1) * input.pageSize
      return {
        items: matches.slice(start, start + input.pageSize),
        page: input.page,
        pageCount: Math.max(1, Math.ceil(matches.length / input.pageSize)),
        total: matches.length,
      }
    },
  }
}
