import { makeCustomers, makeProducts, WAREHOUSES } from './orderEntryData'

/** One hit from a search that covers several kinds of record. */
export type SearchRecord = { kind: 'customer' | 'product' | 'warehouse'; id: string; name: string }

/** Synthetic customers, products, and warehouses in one list, mixed the way a ranked search returns them. */
export function makeSearchRecords(): SearchRecord[] {
  const customers = makeCustomers(WAREHOUSES.length)
  const products = makeProducts(WAREHOUSES.length)
  return WAREHOUSES.flatMap((warehouse, index): SearchRecord[] => [
    { kind: 'customer', id: customers[index].id, name: customers[index].name },
    { kind: 'product', id: products[index].id, name: products[index].name },
    { kind: 'warehouse', id: warehouse.value, name: warehouse.label },
  ])
}
