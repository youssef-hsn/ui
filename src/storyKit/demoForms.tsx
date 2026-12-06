import { useState } from 'react'

import { LocalCombobox } from '@/components/Combobox/LocalCombobox'
import { RemoteCombobox } from '@/components/Combobox/RemoteCombobox'
import { useOpenDraft } from '@/components/DraftStack/useOpenDraft'
import { FormDialog } from '@/components/FormDialog/FormDialog'
import { Button } from '@/components/ui/button'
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
