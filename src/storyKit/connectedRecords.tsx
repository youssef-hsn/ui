import { Archive, PackagePlus, Pencil, Printer } from 'lucide-react'
import { type MouseEvent, useState } from 'react'

import { describeEvent } from '@/components/HistoryPanel/describeEvent'
import { HistoryPanel } from '@/components/HistoryPanel/HistoryPanel'
import type { AuditEvent, HistoryVocabulary } from '@/components/HistoryPanel/historyTypes'
import { LinkedRecords } from '@/components/LinkedRecords/LinkedRecords'
import type { LinkedRecord } from '@/components/LinkedRecords/linkedRecordTypes'
import { RecordFacts } from '@/components/RecordPage/RecordFacts'
import { RecordPage } from '@/components/RecordPage/RecordPage'
import { StatusChip } from '@/components/StatusChip/StatusChip'

import { useStockLinks } from './stockLinks'

type Screen = { kind: 'product' | 'warehouse'; id: string }
type GoTo = (screen: Screen) => void

const PRODUCT_WORDS: HistoryVocabulary = {
  actions: {
    'product.created': 'Product created',
    'product.updated': 'Details changed',
    'stock.linked': 'Warehouse added',
    'stock.unlinked': 'Warehouse removed',
  },
  fields: { reorderPoint: { label: 'Reorder point' }, tags: { label: 'Tags' } },
}

const WAREHOUSE_WORDS: HistoryVocabulary = {
  actions: { 'stock.linked': 'Product added', 'stock.unlinked': 'Product removed' },
}

const PRODUCT_EVENTS: AuditEvent[] = [
  {
    id: 'product-updated',
    action: 'product.updated',
    occurredAt: '2026-06-12T11:05:00Z',
    actorName: 'Tomasz Nowak',
    reason: 'Ran out twice in May',
    changes: { reorderPoint: { before: 20, after: 35 }, tags: { before: ['Heavy'], after: ['Heavy', 'Fast moving'] } },
  },
  { id: 'product-created', action: 'product.created', occurredAt: '2026-05-04T08:20:00Z', actorName: null, changes: {} },
]

const FORMAT = new Intl.DateTimeFormat('en-GB', { dateStyle: 'medium', timeStyle: 'short', timeZone: 'UTC' })
const formatTime = (occurredAt: string) => FORMAT.format(new Date(occurredAt))

const linkTo = (screen: Screen, goTo: GoTo) => (
  <a
    href={`#${screen.kind}s/${screen.id}`}
    onClick={(event: MouseEvent) => {
      event.preventDefault()
      goTo(screen)
    }}
  />
)

const REMOVAL_NOTE = 'This only removes the link. The product and the warehouse stay, and stock already there is not moved.'

function ProductPage({ id, goTo }: { id: string; goTo: GoTo }) {
  const { products, warehouses, links, events, warehouseSource, link, unlink } = useStockLinks()
  const product = products.find((item) => item.id === id)
  if (product == null) return null

  const linked = links.filter((item) => item.productID === id).map((item) => item.warehouseID)
  const records = warehouses
    .filter((warehouse) => linked.includes(warehouse.value))
    .map<LinkedRecord>(({ value, label, code, description }) => ({
      id: value,
      name: label,
      code,
      description,
      link: linkTo({ kind: 'warehouse', id: value }, goTo),
    }))
  const linkEvents = events
    .filter((event) => event.productID === id)
    .map<AuditEvent>((event) => ({
      ...event,
      about: {
        label: warehouses.find((warehouse) => warehouse.value === event.warehouseID)?.label ?? event.warehouseID,
        link: linkTo({ kind: 'warehouse', id: event.warehouseID }, goTo),
      },
    }))
  const entries = [...linkEvents, ...PRODUCT_EVENTS].map((event) => describeEvent(event, PRODUCT_WORDS))

  return (
    <RecordPage
      title={product.name}
      detail={<span className="font-mono">{product.sku}</span>}
      back={<a href="#products">Products</a>}
      status={<StatusChip label="Active" tone="success" />}
      primary={{ id: 'receive', label: 'Receive stock', icon: PackagePlus }}
      actions={[
        { id: 'edit', label: 'Edit', icon: Pencil },
        { id: 'print', label: 'Print label', icon: Printer },
        { id: 'archive', label: 'Archive', icon: Archive, tone: 'danger', startsGroup: true },
      ]}
      asideLabel="Product details"
      aside={
        <RecordFacts
          facts={[
            { label: 'Category', value: 'Fasteners' },
            { label: 'Unit', value: 'Piece' },
            { label: 'Reorder point', value: '35' },
            { label: 'Barcode' },
          ]}
        />
      }
      footer={<HistoryPanel entries={entries} formatTime={formatTime} />}
    >
      <LinkedRecords
        title="Warehouses"
        records={records}
        add={{
          label: 'Add warehouse',
          source: warehouseSource,
          onAdd: (option) => link({ productID: id, warehouseID: option.value }),
        }}
        onRemove={(record) => unlink({ productID: id, warehouseID: record.id })}
        removalNote={() => REMOVAL_NOTE}
        labels={{ empty: 'No warehouse stocks this product yet.' }}
      />
    </RecordPage>
  )
}

function WarehousePage({ id, goTo }: { id: string; goTo: GoTo }) {
  const { products, warehouses, links, events, productSource, link, unlink } = useStockLinks()
  const warehouse = warehouses.find((item) => item.value === id)
  if (warehouse == null) return null

  const linked = links.filter((item) => item.warehouseID === id).map((item) => item.productID)
  const records = products
    .filter((product) => linked.includes(product.id))
    .map<LinkedRecord>((product) => ({
      id: product.id,
      name: product.name,
      code: product.sku,
      link: linkTo({ kind: 'product', id: product.id }, goTo),
    }))
  const entries = events
    .filter((event) => event.warehouseID === id)
    .map((event) =>
      describeEvent(
        {
          ...event,
          about: {
            label: products.find((product) => product.id === event.productID)?.name ?? event.productID,
            link: linkTo({ kind: 'product', id: event.productID }, goTo),
          },
        },
        WAREHOUSE_WORDS,
      ),
    )

  return (
    <RecordPage
      title={warehouse.label}
      detail={warehouse.code != null && <span className="font-mono">{warehouse.code}</span>}
      back={<a href="#warehouses">Warehouses</a>}
      status={<StatusChip label="Open" tone="success" />}
      actions={[{ id: 'edit', label: 'Edit', icon: Pencil }]}
      asideLabel="Warehouse details"
      aside={<RecordFacts facts={[{ label: 'Location', value: warehouse.description }, { label: 'Phone' }]} />}
      footer={<HistoryPanel entries={entries} formatTime={formatTime} />}
    >
      <LinkedRecords
        title="Products"
        records={records}
        add={{
          label: 'Add product',
          source: productSource,
          onAdd: (option) => link({ productID: option.value, warehouseID: id }),
        }}
        onRemove={(record) => unlink({ productID: record.id, warehouseID: id })}
        removalNote={() => REMOVAL_NOTE}
        labels={{ empty: 'This warehouse stocks nothing yet.' }}
      />
    </RecordPage>
  )
}

/** A product page and a warehouse page over one set of links. Every link leads to the other record's page. */
export function ConnectedRecordsDemo() {
  const [screen, setScreen] = useState<Screen>({ kind: 'product', id: 'product-1' })
  const Page = screen.kind === 'product' ? ProductPage : WarehousePage
  return <Page key={`${screen.kind}-${screen.id}`} id={screen.id} goTo={setScreen} />
}
