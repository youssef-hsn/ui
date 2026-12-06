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
