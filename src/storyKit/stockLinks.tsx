import type { Decorator } from '@storybook/react-vite'
import { createContext, type ReactNode, useContext, useMemo, useState } from 'react'

import type { ComboboxOption, ComboboxSource } from '@/components/Combobox/comboboxTypes'
import type { AuditEvent } from '@/components/HistoryPanel/historyTypes'
import type { LinkAddOutcome } from '@/components/LinkedRecords/linkedRecordTypes'

import { createFakeSource } from './fakeSource'
import { makeProducts, type Product, WAREHOUSES } from './orderEntryData'

const SAVE_LATENCY_MS = 150
const STORY_TIME = Date.UTC(2026, 5, 15, 9, 30)
const MINUTE_MS = 60_000

export type StockLink = { productID: string; warehouseID: string }

/** One link, stored once and seen from both records. Its events name both sides too. */
export type StockEvent = AuditEvent & StockLink

/** Synthetic products and the warehouses that stock them, linked many to many. */
export type StockLinks = {
  products: readonly Product[]
  warehouses: readonly ComboboxOption[]
  links: readonly StockLink[]
  /** Newest first. */
  events: readonly StockEvent[]
  productSource: ComboboxSource<Product>
  warehouseSource: ComboboxSource<ComboboxOption>
  link: (pair: StockLink) => Promise<LinkAddOutcome>
  unlink: (pair: StockLink) => Promise<void>
  addProduct: (name: string) => ComboboxOption
}

const INITIAL_LINKS: StockLink[] = [
  { productID: 'product-1', warehouseID: 'wh-north' },
  { productID: 'product-1', warehouseID: 'wh-east' },
  { productID: 'product-2', warehouseID: 'wh-north' },
  { productID: 'product-3', warehouseID: 'wh-north' },
]

const StockLinksContext = createContext<StockLinks | null>(null)

const wait = (ms: number) => new Promise<void>((resolve) => setTimeout(resolve, ms))
const isSame = (a: StockLink, b: StockLink) => a.productID === b.productID && a.warehouseID === b.warehouseID
const productToOption = (product: Product): ComboboxOption => ({ value: product.id, label: product.name, code: product.sku })

/** Gives each mount its own links and events, so stories never leak into each other. */
export function StockLinksProvider({ children }: { children: ReactNode }) {
  const [catalog] = useState(() => {
    const products = makeProducts(24)
    return {
      products,
      productSource: createFakeSource({
        key: ['stock-products'],
        items: () => products,
        toOption: productToOption,
        searchText: (product) => `${product.name} ${product.sku}`,
      }),
      warehouseSource: createFakeSource({
        key: ['stock-warehouses'],
        items: () => WAREHOUSES,
        toOption: (warehouse) => warehouse,
        searchText: (warehouse) => warehouse.label,
      }),
    }
  })
  const [links, setLinks] = useState<readonly StockLink[]>(INITIAL_LINKS)
  const [events, setEvents] = useState<readonly StockEvent[]>([])

  const stock = useMemo<StockLinks>(() => {
    const record = (action: string, pair: StockLink) =>
      setEvents((current) => [
        {
          ...pair,
          id: `event-${current.length + 1}`,
          action,
          occurredAt: new Date(STORY_TIME + current.length * MINUTE_MS).toISOString(),
          actorName: 'Nadia Rahman',
          changes: {},
        },
        ...current,
      ])

    return {
      ...catalog,
      warehouses: WAREHOUSES,
      links,
      events,
      link: async (pair) => {
        await wait(SAVE_LATENCY_MS)
        if (links.some((existing) => isSame(existing, pair))) return 'alreadyLinked'
        setLinks((current) => [...current, pair])
        record('stock.linked', pair)
        return 'added'
      },
      unlink: async (pair) => {
        await wait(SAVE_LATENCY_MS)
        setLinks((current) => current.filter((existing) => !isSame(existing, pair)))
        record('stock.unlinked', pair)
      },
      addProduct: (name) => {
        const number = catalog.products.length + 1
        const product = { id: `product-${number}`, name, sku: `P-${String(number).padStart(4, '0')}` }
        catalog.products.unshift(product)
        return productToOption(product)
      },
    }
  }, [catalog, links, events])

  return <StockLinksContext.Provider value={stock}>{children}</StockLinksContext.Provider>
}

/** Reads the synthetic stock links. Throws outside `StockLinksProvider`. */
export function useStockLinks(): StockLinks {
  const stock = useContext(StockLinksContext)
  if (stock == null) throw new Error('useStockLinks must be used inside StockLinksProvider')
  return stock
}

/** Wraps a story in a fresh `StockLinksProvider`. */
export const withStockLinks: Decorator = (Story) => (
  <StockLinksProvider>
    <Story />
  </StockLinksProvider>
)
