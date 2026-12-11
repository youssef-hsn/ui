import type { Decorator } from '@storybook/react-vite'
import { createContext, type ReactNode, useContext, useState } from 'react'

import type { ComboboxOption, ComboboxSource } from '@/components/Combobox/comboboxTypes'

import { createFakeSource } from './fakeSource'
import {
  type City,
  type Customer,
  makeCities,
  makeCustomers,
  makeProducts,
  type Product,
  REGIONS,
  regionLabel,
  WAREHOUSES,
} from './orderEntryData'

/** Synthetic order-entry data and sources shared by the stories. */
export type OrderEntry = {
  customers: ComboboxSource<Customer>
  cities: (regionID?: string) => ComboboxSource<City>
  products: ComboboxSource<Product>
  regions: ComboboxOption[]
  warehouses: ComboboxOption[]
  addCustomer: (name: string) => ComboboxOption
  addCity: (name: string, regionID: string) => ComboboxOption
}

const OrderEntryContext = createContext<OrderEntry | null>(null)

export const customerToOption = (customer: Customer): ComboboxOption => ({
  value: customer.id,
  label: customer.name,
  code: customer.code,
})

export const cityToOption = (city: City): ComboboxOption => ({
  value: city.id,
  label: city.name,
  description: regionLabel(city.regionID),
})

const productToOption = (product: Product): ComboboxOption => ({
  value: product.id,
  label: product.name,
  code: product.sku,
})

function createOrderEntry(): OrderEntry {
  const customers = makeCustomers(48)
  const cities = makeCities()
  const products = makeProducts(120)
  const citySources = new Map<string, ComboboxSource<City>>()

  const citiesFor = (regionID?: string) => {
    const scope = regionID ?? ''
    const cached = citySources.get(scope)
    if (cached != null) return cached
    const source = createFakeSource({
      key: ['cities', scope],
      items: () => cities.filter((city) => city.regionID === regionID),
      toOption: cityToOption,
      searchText: (city) => city.name,
      enabled: Boolean(regionID),
      blockedBy: 'a region',
    })
    citySources.set(scope, source)
    return source
  }

  return {
    customers: createFakeSource({
      key: ['customers'],
      items: () => customers,
      toOption: customerToOption,
      searchText: (customer) => `${customer.name} ${customer.code}`,
    }),
    cities: citiesFor,
    products: createFakeSource({
      key: ['products'],
      items: () => products,
      toOption: productToOption,
      searchText: (product) => `${product.name} ${product.sku}`,
    }),
    regions: REGIONS,
    warehouses: WAREHOUSES,
    addCustomer: (name) => {
      const customer = { id: `customer-${customers.length + 1}`, name, code: `C-${String(customers.length + 1).padStart(4, '0')}` }
      customers.unshift(customer)
      return customerToOption(customer)
    },
    addCity: (name, regionID) => {
      const city = { id: `${regionID}-city-${cities.length + 1}`, name, regionID }
      cities.unshift(city)
      return cityToOption(city)
    },
  }
}

/** Gives each mount its own mutable synthetic data, so stories never leak into each other. */
export function OrderEntryProvider({ children }: { children: ReactNode }) {
  const [orderEntry] = useState(createOrderEntry)
  return <OrderEntryContext.Provider value={orderEntry}>{children}</OrderEntryContext.Provider>
}

/** Reads the synthetic order-entry data. Throws outside `OrderEntryProvider`. */
export function useOrderEntry(): OrderEntry {
  const orderEntry = useContext(OrderEntryContext)
  if (orderEntry == null) throw new Error('useOrderEntry must be used inside OrderEntryProvider')
  return orderEntry
}

/** Wraps a story in a fresh `OrderEntryProvider`. */
export const withOrderEntry: Decorator = (Story) => (
  <OrderEntryProvider>
    <Story />
  </OrderEntryProvider>
)
