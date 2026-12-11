import type { SyntheticEvent } from 'react'

/** Non-React plumbing shared by the provider and the host: draft containers and interaction marks. */
export type DraftRuntime = {
  containerFor: (id: string) => HTMLDivElement
  release: (keep: ReadonlySet<string>) => void
  markInteraction: (event: SyntheticEvent) => void
  isDraftInteraction: (event: Event) => boolean
}

const CONTAINER_CLASS = 'flex min-h-0 flex-1 flex-col'

/** Creates the per-provider runtime. Containers are created lazily and removed once their draft is gone. */
export function createDraftRuntime(): DraftRuntime {
  const containers = new Map<string, HTMLDivElement>()
  const interactions = new WeakSet<Event>()

  return {
    containerFor: (id) => {
      const existing = containers.get(id)
      if (existing != null) return existing
      const created = document.createElement('div')
      created.className = CONTAINER_CLASS
      containers.set(id, created)
      return created
    },
    release: (keep) => {
      for (const [id, container] of containers) {
        if (keep.has(id)) continue
        container.remove()
        containers.delete(id)
      }
    },
    markInteraction: (event) => {
      interactions.add(event.nativeEvent)
    },
    isDraftInteraction: (event) => interactions.has(event),
  }
}
