import type { ComboboxOption, ComboboxSource } from '@/components/Combobox/comboboxTypes'

/** Filter values keyed by filter, as they would live in the URL. `undefined` means "all". */
export type FilterValues = Record<string, string | undefined>

/** What a local filter's options hook returns. */
export type FilterOptionsState = { options: ComboboxOption[]; isLoading: boolean; error?: string }

/** Where a filter's options come from: a server source, or a hook over local data. */
export type FilterBinding<V extends FilterValues> =
  | { kind: 'remote'; source: (values: V) => ComboboxSource<ComboboxOption> }
  | { kind: 'local'; useOptions: (values: V) => FilterOptionsState }

/** One filter: its key, label, options binding, and the filters it clears when it changes. */
export type FilterDefinition<V extends FilterValues> = {
  key: keyof V & string
  label: string
  binding: FilterBinding<V>
  clears?: ReadonlyArray<keyof V & string>
}

const erasedSources = new WeakMap<object, ComboboxSource<ComboboxOption>>()

/** Erases a source's item type by mapping its items to options, so mixed sources share one type. Cached per source. */
export function toOptionSource<T>(source: ComboboxSource<T>): ComboboxSource<ComboboxOption> {
  const cached = erasedSources.get(source)
  if (cached != null) return cached
  const erased: ComboboxSource<ComboboxOption> = {
    queryKey: source.queryKey,
    enabled: source.enabled,
    blockedBy: source.blockedBy,
    toOption: (option) => option,
    fetchPage: async (input) => {
      const page = await source.fetchPage(input)
      return { ...page, items: page.items.map(source.toOption) }
    },
  }
  erasedSources.set(source, erased)
  return erased
}

/** Declares a filter backed by a server source, derived from the current values. */
export function defineRemoteFilter<V extends FilterValues, T>(input: {
  key: keyof V & string
  label: string
  source: (values: V) => ComboboxSource<T>
  clears?: ReadonlyArray<keyof V & string>
}): FilterDefinition<V> {
  return {
    key: input.key,
    label: input.label,
    clears: input.clears,
    binding: { kind: 'remote', source: (values) => toOptionSource(input.source(values)) },
  }
}

/** Declares a filter backed by a local options hook. */
export function defineLocalFilter<V extends FilterValues>(input: {
  key: keyof V & string
  label: string
  useOptions: (values: V) => FilterOptionsState
  clears?: ReadonlyArray<keyof V & string>
}): FilterDefinition<V> {
  return { key: input.key, label: input.label, clears: input.clears, binding: { kind: 'local', useOptions: input.useOptions } }
}

/** The patch for setting one filter: its value plus every dependent it clears, transitively. */
export function filterChangePatch<V extends FilterValues>(
  definitions: ReadonlyArray<FilterDefinition<V>>,
  key: keyof V & string,
  value: string | undefined,
): Partial<V> {
  const clearsOf = new Map(definitions.map((definition) => [definition.key, definition.clears ?? []]))
  const patch: Record<string, string | undefined> = { [key]: value }
  const visited = new Set<string>([key])
  const queue = [...(clearsOf.get(key) ?? [])]
  while (queue.length > 0) {
    const next = queue.shift()
    if (next == null || visited.has(next)) continue
    visited.add(next)
    patch[next] = undefined
    queue.push(...(clearsOf.get(next) ?? []))
  }
  return patch as Partial<V>
}

/** The patch that clears every filter. */
export function clearFiltersPatch<V extends FilterValues>(definitions: ReadonlyArray<FilterDefinition<V>>): Partial<V> {
  return Object.fromEntries(definitions.map((definition) => [definition.key, undefined])) as Partial<V>
}

/** How many filters have a non-empty value. */
export function countActiveFilters<V extends FilterValues>(definitions: ReadonlyArray<FilterDefinition<V>>, values: V): number {
  return definitions.filter((definition) => Boolean(values[definition.key])).length
}
