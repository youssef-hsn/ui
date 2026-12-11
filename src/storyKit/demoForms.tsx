import { useState } from 'react'

import { LocalCombobox } from '@/components/Combobox/LocalCombobox'
import { RemoteCombobox } from '@/components/Combobox/RemoteCombobox'
import { useOpenDraft } from '@/components/DraftStack/useOpenDraft'
import { FormDialog } from '@/components/FormDialog/FormDialog'
import { Button } from '@/components/ui/button'
import type { ComboboxOption } from '@/components/Combobox/comboboxTypes'
import { Input } from '@/components/ui/input'

import { useOrderEntry } from './orderEntry'

/** A "New order" form: customer (remote), warehouse (local), and a free-text reference. */
export function OrderForm({ open, onClose, onSubmit }: { open: boolean; onClose: () => void; onSubmit?: () => void }) {
  const { customers, warehouses } = useOrderEntry()
  const [customerID, setCustomerID] = useState<string>()
  const [warehouseID, setWarehouseID] = useState<string>()
  const [reference, setReference] = useState('')

  return (
    <FormDialog
      open={open}
      onClose={onClose}
      title="New order"
      description="Orders reserve stock at the chosen warehouse."
      submitLabel="Create order"
      pendingLabel="Creating…"
      onSubmit={() => {
        onSubmit?.()
        onClose()
      }}
    >
      <div className="grid gap-2">
        <label htmlFor="order-customer" className="text-sm font-medium">
          Customer
        </label>
        <RemoteCombobox
          id="order-customer"
          source={customers}
          value={customerID}
          onSelect={(option) => setCustomerID(option?.value)}
          createLabel="New customer"
          renderCreateDialog={({ searchTerm, onCreated, onCancel }) => (
            <CustomerForm initialName={searchTerm} onCreated={onCreated} onClose={onCancel} />
          )}
        />
      </div>
      <div className="grid gap-2">
        <label htmlFor="order-warehouse" className="text-sm font-medium">
          Warehouse
        </label>
        <LocalCombobox
          id="order-warehouse"
          options={warehouses}
          value={warehouseID}
          onSelect={(option) => setWarehouseID(option?.value)}
        />
      </div>
      <div className="grid gap-2">
        <label htmlFor="order-reference" className="text-sm font-medium">
          Reference
        </label>
        <Input id="order-reference" value={reference} onChange={(event) => setReference(event.target.value)} />
      </div>
    </FormDialog>
  )
}

/** A one-field draft form. With `childTitles`, it can open the next title as a child draft. */
export function NameForm({
  title,
  onClose,
  onSubmit,
  childTitles = [],
}: {
  title: string
  onClose: () => void
  onSubmit?: (title: string) => void
  childTitles?: string[]
}) {
  const openDraft = useOpenDraft()
  const [childTitle, ...grandchildTitles] = childTitles
  const fieldID = `${title.toLowerCase().replaceAll(' ', '-')}-name`

  return (
    <FormDialog
      open
      onClose={onClose}
      title={title}
      submitLabel="Save"
      pendingLabel="Saving…"
      onSubmit={() => {
        onSubmit?.(title)
        onClose()
      }}
    >
      <div className="grid gap-2">
        <label htmlFor={fieldID} className="text-sm font-medium">
          {title} name
        </label>
        <Input id={fieldID} />
      </div>
      {childTitle != null && (
        <Button
          type="button"
          variant="ghost"
          className="justify-self-start"
          onClick={() =>
            openDraft({
              title: childTitle,
              render: (close) => (
                <NameForm title={childTitle} childTitles={grandchildTitles} onSubmit={onSubmit} onClose={close} />
              ),
            })
          }
        >
          Add {childTitle}
        </Button>
      )}
    </FormDialog>
  )
}

/** A "New customer" form: name (prefilled from the search), region, and a city blocked until a region is picked. */
export function CustomerForm({
  initialName,
  onCreated,
  onClose,
}: {
  initialName: string
  onCreated: (option: ComboboxOption) => void
  onClose: () => void
}) {
  const { regions, cities, addCustomer } = useOrderEntry()
  const [name, setName] = useState(initialName)
  const [regionID, setRegionID] = useState<string>()
  const [cityID, setCityID] = useState<string>()

  return (
    <FormDialog
      open
      onClose={onClose}
      title="New customer"
      submitLabel="Save"
      pendingLabel="Saving…"
      onSubmit={() => onCreated(addCustomer(name.trim() || initialName))}
    >
      <div className="grid gap-2">
        <label htmlFor="customer-name" className="text-sm font-medium">
          Name
        </label>
        <Input id="customer-name" value={name} onChange={(event) => setName(event.target.value)} />
      </div>
      <div className="grid gap-2">
        <label htmlFor="customer-region" className="text-sm font-medium">
          Region
        </label>
        <LocalCombobox
          id="customer-region"
          options={regions}
          value={regionID}
          onSelect={(option) => {
            setRegionID(option?.value)
            setCityID(undefined)
          }}
        />
      </div>
      <div className="grid gap-2">
        <label htmlFor="customer-city" className="text-sm font-medium">
          City
        </label>
        <RemoteCombobox
          id="customer-city"
          source={cities(regionID)}
          value={cityID}
          onSelect={(option) => setCityID(option?.value)}
          createLabel="New city"
          renderCreateDialog={({ searchTerm, onCreated: onCityCreated, onCancel }) => (
            <CityForm initialName={searchTerm} regionID={regionID ?? ''} onCreated={onCityCreated} onClose={onCancel} />
          )}
        />
      </div>
    </FormDialog>
  )
}

/** A "New city" form for a region, with the name prefilled from the search. */
export function CityForm({
  initialName,
  regionID,
  onCreated,
  onClose,
}: {
  initialName: string
  regionID: string
  onCreated: (option: ComboboxOption) => void
  onClose: () => void
}) {
  const { addCity } = useOrderEntry()
  const [name, setName] = useState(initialName)

  return (
    <FormDialog
      open
      onClose={onClose}
      title="New city"
      submitLabel="Save"
      pendingLabel="Saving…"
      onSubmit={() => onCreated(addCity(name.trim() || initialName, regionID))}
    >
      <div className="grid gap-2">
        <label htmlFor="city-name" className="text-sm font-medium">
          Name
        </label>
        <Input id="city-name" value={name} onChange={(event) => setName(event.target.value)} />
      </div>
    </FormDialog>
  )
}
