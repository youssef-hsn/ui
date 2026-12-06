import type { ComboboxOption } from '@/components/Combobox/comboboxTypes'

export const REGIONS: ComboboxOption[] = [
  { value: 'region-coastal', label: 'Coastal' },
  { value: 'region-highlands', label: 'Highlands' },
  { value: 'region-lakeside', label: 'Lakeside' },
  { value: 'region-valley', label: 'Valley' },
  { value: 'region-desert', label: 'Desert' },
  { value: 'region-northern', label: 'Northern' },
]

export const WAREHOUSES: ComboboxOption[] = [
  { value: 'wh-north', label: 'North depot', code: 'WH-01', description: 'Coastal' },
  { value: 'wh-northgate', label: 'Northgate' },
  { value: 'wh-south', label: 'South yard' },
  { value: 'wh-east', label: 'East dock' },
  { value: 'wh-west', label: 'West hub' },
  { value: 'wh-port', label: 'Port depot', description: 'North wing' },
]

export type Customer = { id: string; name: string; code: string }
export type City = { id: string; name: string; regionID: string }
export type Product = { id: string; name: string; sku: string }

const CUSTOMER_PREFIXES = ['Northwind', 'Nova', 'Noble', 'Harbor', 'Summit', 'Cedar', 'Atlas', 'Beacon', 'Lumen', 'Orchard', 'Pioneer', 'Meridian']
const CUSTOMER_SUFFIXES = ['Traders', 'Supply', 'Foods', 'Logistics']
const CITY_SUFFIXES = ['Bay', 'Ridge', 'Falls', 'Crossing', 'Springs']
const PRODUCT_ADJECTIVES = ['Steel', 'Cedar', 'Linen', 'Copper', 'Granite', 'Bamboo', 'Wool', 'Glass', 'Clay', 'Oak']
const PRODUCT_NOUNS = ['bracket', 'crate', 'panel', 'hinge', 'basket', 'lamp', 'shelf', 'tray', 'stool', 'frame', 'bowl', 'hook']

const pad = (value: number) => String(value).padStart(4, '0')

/** Deterministic synthetic customers, `C-0001` onward. */
export function makeCustomers(count: number): Customer[] {
  return Array.from({ length: count }, (_, index) => {
    const prefix = CUSTOMER_PREFIXES[index % CUSTOMER_PREFIXES.length]
    const suffix = CUSTOMER_SUFFIXES[Math.floor(index / CUSTOMER_PREFIXES.length) % CUSTOMER_SUFFIXES.length]
    return { id: `customer-${index + 1}`, name: `${prefix} ${suffix}`, code: `C-${pad(index + 1)}` }
  })
}

/** Five synthetic cities per region. */
export function makeCities(): City[] {
  return REGIONS.flatMap((region) =>
    CITY_SUFFIXES.map((suffix, index) => ({
      id: `${region.value}-city-${index + 1}`,
      name: `${region.label} ${suffix}`,
      regionID: region.value,
    })),
  )
}

/** Deterministic synthetic products, `P-0001` onward. */
export function makeProducts(count: number): Product[] {
  return Array.from({ length: count }, (_, index) => {
    const adjective = PRODUCT_ADJECTIVES[index % PRODUCT_ADJECTIVES.length]
    const noun = PRODUCT_NOUNS[Math.floor(index / PRODUCT_ADJECTIVES.length) % PRODUCT_NOUNS.length]
    return { id: `product-${index + 1}`, name: `${adjective} ${noun}`, sku: `P-${pad(index + 1)}` }
  })
}

/** The region label for a region value, for city descriptions. */
export function regionLabel(regionID: string): string {
  return REGIONS.find((region) => region.value === regionID)?.label ?? regionID
}
