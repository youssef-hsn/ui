import type { Meta, StoryObj } from '@storybook/react-vite'
import { useState } from 'react'
import { expect, fireEvent, fn, waitFor, within } from 'storybook/test'

import type { ComboboxOption } from '@/components/Combobox/comboboxTypes'
import { FormDialog } from '@/components/FormDialog/FormDialog'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { createFakeSource } from '@/storyKit/fakeSource'
import type { Product } from '@/storyKit/orderEntryData'
import { portal, waitForPopoverToClose } from '@/storyKit/portal'
import { useStockLinks, withStockLinks } from '@/storyKit/stockLinks'
import { withQueryClient } from '@/storyKit/withQueryClient'

import { LinkedRecords, type LinkedRecordsProps } from './LinkedRecords'
import type { LinkBlocker, LinkedRecord } from './linkedRecordTypes'

type StoryArgs = LinkedRecordsProps<unknown> & {
  onAdded?: (option: ComboboxOption) => void
  onRemoved?: (record: LinkedRecord) => void
}

type Behavior = {
  canAdd?: boolean
  canRemove?: boolean
  canOpen?: boolean
  canCreate?: boolean
  staleIDs?: readonly string[]
  failAdd?: (option: ComboboxOption) => Error | undefined
  failRemove?: (record: LinkedRecord) => Error | undefined
}

const FAILURE_LATENCY_MS = 150

const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms))

const failAfterLatency = async (error: Error | undefined) => {
  if (error == null) return
  await wait(FAILURE_LATENCY_MS)
  throw error
}

const warehouseRecord = (warehouse: ComboboxOption, canOpen: boolean): LinkedRecord => ({
  id: warehouse.value,
  name: warehouse.label,
  code: warehouse.code,
  description: warehouse.description,
  link: canOpen ? <a href={`#${warehouse.value}`} /> : undefined,
})

const productRecord = (product: Product, canOpen: boolean): LinkedRecord => ({
  id: product.id,
  name: product.name,
  code: product.sku,
  link: canOpen ? <a href={`#${product.id}`} /> : undefined,
})

const sectionProps = ({
  title,
  headingLevel,
  isLoading,
  error,
  onRetry,
  getBlockers,
  labels,
  className,
}: StoryArgs) => ({ title, headingLevel, isLoading, error, onRetry, getBlockers, labels, className })

function NewProductForm({
  initialName,
  onCreated,
  onClose,
}: {
  initialName: string
  onCreated: (option: ComboboxOption) => void
  onClose: () => void
}) {
  const { addProduct } = useStockLinks()
  const [name, setName] = useState(initialName)
  return (
    <FormDialog
      open
      onClose={onClose}
      title="New product"
      submitLabel="Save"
      pendingLabel="Saving…"
      onSubmit={() => onCreated(addProduct(name.trim() || initialName))}
    >
      <div className="grid gap-2">
        <label htmlFor="new-product-name" className="font-medium text-sm">
          Name
        </label>
        <Input id="new-product-name" value={name} onChange={(event) => setName(event.target.value)} />
      </div>
    </FormDialog>
  )
}

function ProductWarehouses({
  args,
  productID = 'product-1',
  behavior = {},
}: {
  args: StoryArgs
  productID?: string
  behavior?: Behavior
}) {
  const stock = useStockLinks()
  const { canAdd = true, canRemove = true, canOpen = true, failAdd, failRemove } = behavior
  const [staleIDs, setStaleIDs] = useState(behavior.staleIDs ?? [])
  const records = stock.links
    .filter((link) => link.productID === productID && !staleIDs.includes(link.warehouseID))
    .flatMap((link) => {
      const warehouse = stock.warehouses.find((candidate) => candidate.value === link.warehouseID)
      return warehouse == null ? [] : [warehouseRecord(warehouse, canOpen)]
    })

  return (
    <LinkedRecords<ComboboxOption>
      {...sectionProps(args)}
      title={args.title}
      records={records}
      removalNote={
        args.removalNote ??
        ((record) => `${record.name} stops stocking this product. The warehouse and the product are not deleted.`)
      }
      add={
        canAdd
          ? {
              label: 'Add warehouse',
              source: stock.warehouseSource,
              onAdd: async (option) => {
                args.onAdded?.(option)
                await failAfterLatency(failAdd?.(option))
                const outcome = await stock.link({ productID, warehouseID: option.value })
                setStaleIDs([])
                return outcome
              },
            }
          : undefined
      }
      onRemove={
        canRemove
          ? async (record) => {
              args.onRemoved?.(record)
              await failAfterLatency(failRemove?.(record))
              await stock.unlink({ productID, warehouseID: record.id })
            }
          : undefined
      }
    />
  )
}

function WarehouseProducts({
  args,
  warehouseID = 'wh-north',
  behavior = {},
}: {
  args: StoryArgs
  warehouseID?: string
  behavior?: Behavior
}) {
  const stock = useStockLinks()
  const { canAdd = true, canRemove = true, canOpen = true, canCreate = false, failAdd, failRemove } = behavior
  const records = stock.links
    .filter((link) => link.warehouseID === warehouseID)
    .flatMap((link) => {
      const product = stock.products.find((candidate) => candidate.id === link.productID)
      return product == null ? [] : [productRecord(product, canOpen)]
    })

  return (
    <LinkedRecords<Product>
      {...sectionProps(args)}
      title={args.title}
      records={records}
      removalNote={
        args.removalNote ??
        ((record) => `${record.name} stops being stocked here. The product and the warehouse are not deleted.`)
      }
      add={
        canAdd
          ? {
              label: 'Add product',
              source: stock.productSource,
              createLabel: canCreate ? 'New product' : undefined,
              renderCreateDialog: canCreate
                ? ({ searchTerm, onCreated, onCancel }) => (
                    <NewProductForm initialName={searchTerm} onCreated={onCreated} onClose={onCancel} />
                  )
                : undefined,
              onAdd: async (option) => {
                args.onAdded?.(option)
                await failAfterLatency(failAdd?.(option))
                return stock.link({ productID: option.value, warehouseID })
              },
            }
          : undefined
      }
      onRemove={
        canRemove
          ? async (record) => {
              args.onRemoved?.(record)
              await failAfterLatency(failRemove?.(record))
              await stock.unlink({ productID: record.id, warehouseID })
            }
          : undefined
      }
    />
  )
}

const ARABIC_WAREHOUSES = [
  { id: 'wh-1', name: 'مستودع الشمال', code: 'WH-01', description: 'الساحل' },
  { id: 'wh-2', name: 'مستودع الميناء', code: 'WH-06', description: 'الجناح الشمالي' },
  { id: 'wh-3', name: 'مستودع الشرق', code: 'WH-04', description: undefined },
]

const arabicWarehouseSource = createFakeSource({
  key: ['arabic-warehouses'],
  items: () => ARABIC_WAREHOUSES,
  toOption: (warehouse) => ({ value: warehouse.id, label: warehouse.name, code: warehouse.code }),
  searchText: (warehouse) => warehouse.name,
})

const ARABIC_LABELS = {
  added: (name: string) => `تمت إضافة ${name}.`,
  alreadyLinked: (name: string) => `${name} مرتبط بالفعل.`,
  undo: 'تراجع',
  alreadyAdded: 'مضاف',
  remove: (name: string) => `إزالة ${name}`,
  empty: 'لا شيء مرتبط بعد.',
  loading: 'جارٍ التحميل…',
  retry: 'إعادة المحاولة',
  removeTitle: (name: string) => `إزالة ${name}؟`,
  keep: 'إبقاء',
  removeLink: 'إزالة الرابط',
  removing: 'جارٍ الإزالة…',
  blockedTitle: (name: string) => `لا يمكن إزالة ${name} الآن`,
  blockers: 'السجلات التي تمنع الإزالة',
  close: 'إغلاق',
}

const LONG_RECORDS: LinkedRecord[] = [
  {
    id: 'long-1',
    name: 'Northern Coastal Distribution and Cross-Dock Consolidation Centre, Building 4, Receiving Annex',
    code: 'WH-0001-NORTH-COASTAL-ANNEX',
    description:
      'Handles inbound pallets from the three harbour terminals and re-sorts them for the inland routes before 06:00 each morning.',
    link: <a href="#long-1" />,
  },
  {
    id: 'long-2',
    name: 'Supercalifragilisticexpialidocious-Warehouse-Number-Two-With-A-Name-That-Never-Breaks-Anywhere',
    code: 'WH-0002',
    link: <a href="#long-2" />,
  },
  { id: 'long-3', name: 'East dock', description: 'Short and quiet.', link: <a href="#long-3" /> },
]

const NORTH_DEPOT_BLOCKERS: LinkBlocker[] = [
  { id: 'TR-1007', label: 'Transfer TR-1007', link: <a href="#TR-1007" /> },
  { id: 'TR-1012', label: 'Transfer TR-1012', link: <a href="#TR-1012" /> },
]

const refusal = (message: string, blockers: readonly LinkBlocker[]) => Object.assign(new Error(message), { blockers })

const readBlockers = (error: unknown): readonly LinkBlocker[] | undefined =>
  error instanceof Error && 'blockers' in error ? (error.blockers as readonly LinkBlocker[]) : undefined

const rect = (element: Element) => element.getBoundingClientRect()

const meta = {
  title: 'Components/LinkedRecords',
  component: LinkedRecords,
  decorators: [
    withQueryClient,
    withStockLinks,
    (Story) => (
      <div className="w-[min(36rem,calc(100vw-2rem))]">
        <Story />
      </div>
    ),
  ],
  parameters: {
    layout: 'centered',
    docs: {
      description: {
        component: [
          'A section on a record page that lists the records linked to it and lets a person add and remove links without leaving the page. Put the same component on both records of a link: the warehouses of a product, and the products of a warehouse.',
          'Adding is one button and a search. The result shows in one line under the heading, with Undo after an add. Removing always asks first, says what it does and does not do, and when the server refuses it names the records that are in the way. Leave `add` or `onRemove` out and that control disappears, which is how permissions are shown here.',
          '**State.** The section owns the add that is going through, the line saying how the last change went, the row that was just added, and the open remove dialog. The caller owns `records`, and refreshes them before `onAdd` and `onRemove` resolve. A later change, or unmounting, drops the result of an earlier one, so a slow answer never shows under the wrong record.',
          '**Optimization.** The add list is a `RemoteCombobox`: searched and paged on the server, debounced, and cancelled when superseded. Rows already linked stay in it, unpickable and marked Added, so nobody has to compare two lists. Define `add.source` once, at module scope or memoized.',
        ].join('\n\n'),
      },
    },
  },
  tags: ['autodocs'],
  argTypes: {
    headingLevel: { control: 'inline-radio', options: [2, 3] },
    records: { control: false },
    add: { control: false },
    onRemove: { control: false },
    removalNote: { control: false },
    getBlockers: { control: false },
    labels: { control: false },
  },
  args: { title: 'Warehouses', records: [], onAdded: fn(), onRemoved: fn() },
} satisfies Meta<StoryArgs>

export default meta
type Story = StoryObj<typeof meta>
type PlayContext = Parameters<NonNullable<Story['play']>>[0]

const pickOption = async ({ canvas, canvasElement, userEvent }: PlayContext, buttonName: string, optionName: RegExp) => {
  await userEvent.click(canvas.getByRole('button', { name: buttonName }))
  await userEvent.click(await portal(canvasElement).findByRole('option', { name: optionName }))
}

const confirmRemoval = async ({ canvas, canvasElement, userEvent }: PlayContext, name: string) => {
  const body = portal(canvasElement)
  await userEvent.click(canvas.getByRole('button', { name: `Remove ${name}` }))
  const dialog = await body.findByRole('alertdialog', { name: `Remove ${name}?` })
  await userEvent.click(within(dialog).getByRole('button', { name: 'Remove link' }))
  await waitFor(() => expect(body.queryByRole('alertdialog')).toBeNull())
}

/** Two linked warehouses, each with its code and description. The Add button sits at the inline end of the heading, and the list inside it marks the warehouses already linked as Added. */
export const Default: Story = {
  render: (args) => <ProductWarehouses args={args} />,
  play: async ({ canvas, canvasElement, userEvent }) => {
    const body = portal(canvasElement)
    const heading = await canvas.findByRole('heading', { level: 2, name: 'Warehouses 2' })
    const add = canvas.getByRole('button', { name: 'Add warehouse' })
    await expect(rect(add).left).toBeGreaterThan(rect(heading).right)
    await expect(canvas.getAllByRole('listitem')).toHaveLength(2)
    const north = canvas.getByRole('link', { name: 'North depot' })
    await expect(north).toHaveAttribute('href', '#wh-north')
    const row = north.closest('li') as HTMLElement
    await expect(within(row).getByText('WH-01')).toHaveClass('font-mono')
    await expect(within(row).getByText('Coastal')).toHaveClass('text-muted-foreground')
    const remove = within(row).getByRole('button', { name: 'Remove North depot' })
    await expect(remove).toHaveClass('size-8')
    await userEvent.hover(remove)
    await waitFor(() => expect(body.getByRole('tooltip')).toHaveTextContent('Remove North depot'))
    await userEvent.unhover(remove)
    await userEvent.click(add)
    const linked = await body.findByRole('option', { name: /^North depot/ })
    await expect(linked).toHaveAttribute('aria-disabled', 'true')
    await expect(linked).toHaveTextContent('Added')
    await expect(await body.findByRole('option', { name: /^Northgate/ })).not.toHaveAttribute('aria-disabled', 'true')
    await userEvent.keyboard('{Escape}')
    await waitForPopoverToClose(canvasElement)
    await expect(add).toHaveFocus()
  },
}

/** The warehouses of a product and the products of a warehouse, on one set of links. A link added or removed on either side shows on the other, because the caller refreshes both lists. */
export const BothSides: Story = {
  parameters: { layout: 'padded' },
  decorators: [
    (Story) => (
      <div className="w-[min(64rem,calc(100vw-2rem))]">
        <Story />
      </div>
    ),
  ],
  render: (args) => (
    <div className="grid items-start gap-8 md:grid-cols-2">
      <ProductWarehouses args={{ ...args, title: 'Warehouses' }} />
      <WarehouseProducts args={{ ...args, title: 'Products' }} />
    </div>
  ),
  play: async (context) => {
    const { canvas, canvasElement, userEvent } = context
    const body = portal(canvasElement)
    const inWarehouses = within(canvas.getByRole('region', { name: /^Warehouses/ }))
    const inProducts = within(canvas.getByRole('region', { name: /^Products/ }))
    await expect(await inProducts.findByRole('link', { name: 'Steel bracket' })).toBeInTheDocument()
    await expect(inWarehouses.getByRole('link', { name: 'North depot' })).toBeInTheDocument()

    await userEvent.click(inProducts.getByRole('button', { name: 'Remove Steel bracket' }))
    await userEvent.click(within(await body.findByRole('alertdialog')).getByRole('button', { name: 'Remove link' }))
    await waitFor(() => expect(body.queryByRole('alertdialog')).toBeNull())
    await waitFor(() => expect(inWarehouses.queryByRole('link', { name: 'North depot' })).toBeNull())

    await userEvent.click(inProducts.getByRole('button', { name: 'Add product' }))
    await userEvent.click(await body.findByRole('option', { name: /^Steel bracket/ }))
    await waitFor(() => expect(inProducts.getByRole('status')).toHaveTextContent('Steel bracket added.'))
    await expect(await inWarehouses.findByRole('link', { name: 'North depot' })).toBeInTheDocument()
    await expect(canvas.getByRole('heading', { name: 'Warehouses 2' })).toBeInTheDocument()

    await userEvent.click(inWarehouses.getByRole('button', { name: 'Remove North depot' }))
    await userEvent.click(within(await body.findByRole('alertdialog')).getByRole('button', { name: 'Remove link' }))
    await waitFor(() => expect(body.queryByRole('alertdialog')).toBeNull())
    await waitFor(() => expect(inProducts.queryByRole('link', { name: 'Steel bracket' })).toBeNull())
    await expect(canvas.getByRole('heading', { name: 'Warehouses 1' })).toHaveFocus()
    await expect(inProducts.getByRole('link', { name: 'Cedar bracket' })).toBeInTheDocument()
  },
}

/** Someone else linked East dock first, so this list is out of date. The result line says so and offers no Undo, because this person added nothing. */
export const AlreadyLinked: Story = {
  render: (args) => <ProductWarehouses args={args} behavior={{ staleIDs: ['wh-east'] }} />,
  play: async (context) => {
    const { canvas } = context
    await expect(await canvas.findByRole('heading', { name: 'Warehouses 1' })).toBeInTheDocument()
    await pickOption(context, 'Add warehouse', /^East dock/)
    await waitFor(() => expect(canvas.getByRole('status')).toHaveTextContent('East dock was already linked.'))
    await expect(await canvas.findByRole('link', { name: 'East dock' })).toBeInTheDocument()
    await expect(canvas.queryByRole('button', { name: 'Undo' })).toBeNull()
    await expect(canvas.getByRole('button', { name: 'Add warehouse' })).toHaveFocus()
  },
}

/** Add shows a spinner and ignores presses while it saves, and keeps focus. Then one line says what happened and offers Undo, with no timer, and the new row is tinted for a moment. Undo removes it without asking and moves focus to the heading. A failed undo says why. */
export const AddThenUndo: Story = {
  render: (args) => (
    <ProductWarehouses
      args={args}
      behavior={{
        failRemove: (record) =>
          record.id === 'wh-west' ? new Error('West hub is locked while a stock count is running.') : undefined,
      }}
    />
  ),
  play: async (context) => {
    const { canvas, canvasElement, userEvent, args } = context
    const body = portal(canvasElement)
    const add = canvas.getByRole('button', { name: 'Add warehouse' })
    const heading = await canvas.findByRole('heading', { name: 'Warehouses 2' })

    await pickOption(context, 'Add warehouse', /^South yard/)
    await expect(add).toHaveAttribute('aria-busy', 'true')
    fireEvent.click(add)
    await expect(add).toHaveAttribute('aria-expanded', 'false')
    await waitFor(() => expect(add).toHaveFocus())
    await waitFor(() => expect(canvas.getByRole('status')).toHaveTextContent('South yard added.'))
    await expect(args.onAdded).toHaveBeenCalledOnce()
    await expect(add).not.toHaveAttribute('aria-busy')
    await expect(add).toHaveFocus()
    const row = (await canvas.findByRole('link', { name: 'South yard' })).closest('li') as HTMLElement
    await expect(row).toHaveClass('bg-primary/10', 'transition-colors')
    await waitFor(() => expect(row).not.toHaveClass('bg-primary/10'), { timeout: 2000 })
    await expect(canvas.getByRole('status')).toHaveTextContent('South yard added.')

    await userEvent.click(canvas.getByRole('button', { name: 'Undo' }))
    await expect(body.queryByRole('alertdialog')).toBeNull()
    await waitFor(() => expect(canvas.queryByRole('link', { name: 'South yard' })).toBeNull())
    await expect(args.onRemoved).toHaveBeenCalledWith(expect.objectContaining({ id: 'wh-south' }))
    await expect(canvas.getByRole('status')).toBeEmptyDOMElement()
    await expect(heading).toHaveFocus()

    await pickOption(context, 'Add warehouse', /^West hub/)
    await waitFor(() => expect(canvas.getByRole('status')).toHaveTextContent('West hub added.'))
    await userEvent.click(await canvas.findByRole('button', { name: 'Undo' }))
    await expect(await canvas.findByRole('alert')).toHaveTextContent('West hub is locked while a stock count is running.')
    await expect(canvas.getByRole('link', { name: 'West hub' })).toBeInTheDocument()
    await expect(canvas.queryByRole('button', { name: 'Undo' })).toBeNull()
    await expect(heading).toHaveFocus()
  },
}

/** Adding a product that does not exist yet. The footer offers to create it, a small form opens with the search text filled in, and the new product is linked as soon as it exists. Focus returns to Add. */
export const CreateMissing: Story = {
  render: (args) => <WarehouseProducts args={args} behavior={{ canCreate: true }} />,
  play: async (context) => {
    const { canvas, canvasElement, userEvent } = context
    const body = portal(canvasElement)
    const add = canvas.getByRole('button', { name: 'Add product' })
    await userEvent.click(add)
    await userEvent.type(await body.findByPlaceholderText('Search…'), 'Brass hinge')
    await userEvent.click(await body.findByRole('button', { name: 'Create “Brass hinge”' }))
    const dialog = await body.findByRole('dialog', { name: 'New product' })
    await expect(within(dialog).getByRole('textbox', { name: 'Name' })).toHaveValue('Brass hinge')
    await userEvent.click(within(dialog).getByRole('button', { name: 'Save' }))
    await waitFor(() => expect(canvas.getByRole('status')).toHaveTextContent('Brass hinge added.'))
    await expect(await canvas.findByRole('link', { name: 'Brass hinge' })).toBeInTheDocument()
    await expect(canvas.getByRole('button', { name: 'Undo' })).toBeInTheDocument()
    await waitFor(() => expect(body.queryByRole('dialog')).toBeNull())
    await waitFor(() => expect(add).toHaveFocus())
  },
}

/** When the server turns an add down, its own message shows in the same place, as an alert. Focus stays on Add, nothing changes in the list, and the next change replaces the message. */
export const AddFails: Story = {
  render: (args) => (
    <ProductWarehouses
      args={args}
      behavior={{
        failAdd: (option) => (option.value === 'wh-south' ? new Error('South yard is closed to new stock until 12/01/2027.') : undefined),
      }}
    />
  ),
  play: async (context) => {
    const { canvas } = context
    const add = canvas.getByRole('button', { name: 'Add warehouse' })
    await expect(await canvas.findByRole('heading', { name: 'Warehouses 2' })).toBeInTheDocument()
    await pickOption(context, 'Add warehouse', /^South yard/)
    await expect(await canvas.findByRole('alert')).toHaveTextContent('South yard is closed to new stock until 12/01/2027.')
    await expect(canvas.getByRole('status')).toBeEmptyDOMElement()
    await expect(canvas.getAllByRole('listitem')).toHaveLength(2)
    await expect(add).not.toHaveAttribute('aria-busy')
    await expect(add).toHaveFocus()
    await waitForPopoverToClose(context.canvasElement)
    await pickOption(context, 'Add warehouse', /^West hub/)
    await waitFor(() => expect(canvas.getByRole('status')).toHaveTextContent('West hub added.'))
    await expect(canvas.queryByRole('alert')).toBeNull()
  },
}

/** Removing always asks, and says what it does and does not do. Keep is focused first. Keep returns focus to the ✕. While the removal is going through, both buttons are off and Escape does nothing. An ordinary failure stays in the dialog as an alert. A removal that works closes it and moves focus to the heading. */
export const RemoveAsksFirst: Story = {
  render: (args) => (
    <ProductWarehouses
      args={args}
      behavior={{
        failRemove: (record) =>
          record.id === 'wh-east' ? new Error('East dock could not be reached. Try again in a moment.') : undefined,
      }}
    />
  ),
  play: async (context) => {
    const { canvas, canvasElement, userEvent, args } = context
    const body = portal(canvasElement)
    const heading = await canvas.findByRole('heading', { name: 'Warehouses 2' })
    const note = 'North depot stops stocking this product. The warehouse and the product are not deleted.'

    await userEvent.click(canvas.getByRole('button', { name: 'Remove North depot' }))
    const asking = await body.findByRole('alertdialog', { name: 'Remove North depot?' })
    await expect(asking).toHaveAccessibleDescription(note)
    const keep = within(asking).getByRole('button', { name: 'Keep' })
    await expect(keep).toHaveFocus()
    await expect(within(asking).getByRole('button', { name: 'Remove link' })).toBeInTheDocument()
    await expect(args.onRemoved).not.toHaveBeenCalled()
    await userEvent.click(keep)
    await waitFor(() => expect(body.queryByRole('alertdialog')).toBeNull())
    await waitFor(() => expect(canvas.getByRole('button', { name: 'Remove North depot' })).toHaveFocus())
    await expect(canvas.getAllByRole('listitem')).toHaveLength(2)

    await userEvent.click(canvas.getByRole('button', { name: 'Remove East dock' }))
    const failing = await body.findByRole('alertdialog', { name: 'Remove East dock?' })
    const keepFailing = within(failing).getByRole('button', { name: 'Keep' })
    const confirm = within(failing).getByRole('button', { name: 'Remove link' })
    await userEvent.click(confirm)
    await expect(confirm).toHaveAttribute('aria-disabled', 'true')
    await expect(keepFailing).toHaveAttribute('aria-disabled', 'true')
    await userEvent.keyboard('{Escape}')
    await expect(body.getByRole('alertdialog')).toBeInTheDocument()
    await expect(await within(failing).findByRole('alert')).toHaveTextContent(
      'East dock could not be reached. Try again in a moment.',
    )
    await expect(confirm).not.toHaveAttribute('aria-disabled')
    await expect(keepFailing).not.toHaveAttribute('aria-disabled')
    await expect(confirm).toHaveFocus()
    await userEvent.click(keepFailing)
    await waitFor(() => expect(body.queryByRole('alertdialog')).toBeNull())
    await waitFor(() => expect(canvas.getByRole('button', { name: 'Remove East dock' })).toHaveFocus())

    await confirmRemoval(context, 'North depot')
    await waitFor(() => expect(canvas.queryByRole('link', { name: 'North depot' })).toBeNull())
    await expect(args.onRemoved).toHaveBeenCalledWith(expect.objectContaining({ id: 'wh-north' }))
    await expect(canvas.getByRole('heading', { name: 'Warehouses 1' })).toBe(heading)
    await waitFor(() => expect(heading).toHaveFocus())
  },
}

/** The server refuses and names why. The dialog turns into an explanation with the blocking records as links, and its only button is Close, which is focused. Closing returns focus to the ✕, and the link stays. */
export const RemovalRefused: Story = {
  args: { getBlockers: readBlockers },
  render: (args) => (
    <ProductWarehouses
      args={args}
      behavior={{
        failRemove: (record) =>
          record.id === 'wh-north'
            ? refusal('2 open transfers still move this product through North depot.', NORTH_DEPOT_BLOCKERS)
            : undefined,
      }}
    />
  ),
  play: async ({ canvas, canvasElement, userEvent }) => {
    const body = portal(canvasElement)
    await expect(await canvas.findByRole('heading', { name: 'Warehouses 2' })).toBeInTheDocument()
    await userEvent.click(canvas.getByRole('button', { name: 'Remove North depot' }))
    const asking = await body.findByRole('alertdialog', { name: 'Remove North depot?' })
    await userEvent.click(within(asking).getByRole('button', { name: 'Remove link' }))
    const refused = await body.findByRole('alertdialog', { name: 'North depot can’t be removed yet' })
    await expect(refused).toHaveAccessibleDescription('2 open transfers still move this product through North depot.')
    const blockers = within(within(refused).getByRole('list', { name: 'Records that block removal' }))
    await expect(blockers.getByRole('link', { name: 'Transfer TR-1007' })).toHaveAttribute('href', '#TR-1007')
    await expect(blockers.getByRole('link', { name: 'Transfer TR-1012' })).toHaveAttribute('href', '#TR-1012')
    await expect(within(refused).getAllByRole('button')).toHaveLength(1)
    const close = within(refused).getByRole('button', { name: 'Close' })
    await expect(close).toHaveFocus()
    await userEvent.click(close)
    await waitFor(() => expect(body.queryByRole('alertdialog')).toBeNull())
    await waitFor(() => expect(canvas.getByRole('button', { name: 'Remove North depot' })).toHaveFocus())
    await expect(canvas.getAllByRole('listitem')).toHaveLength(2)
  },
}

/** However many records block it, the dialog stays inside the window and scrolls. */
export const ManyBlockers: Story = {
  render: function ManyBlockersStory(args) {
    return (
      <LinkedRecords
        {...args}
        records={[{ id: 'wh-north', name: 'North depot' }]}
        onRemove={async () => {
          throw new Error('40 open transfers still move this product through North depot.')
        }}
        getBlockers={() =>
          Array.from({ length: 40 }, (_, index) => ({
            id: `transfer-${index}`,
            label: `TR-${1007 + index}`,
            link: <a href={`#TR-${1007 + index}`} />,
          }))
        }
      />
    )
  },
  play: async ({ canvas, canvasElement, userEvent }) => {
    await userEvent.click(canvas.getByRole('button', { name: 'Remove North depot' }))
    const dialog = await portal(canvasElement).findByRole('alertdialog')
    await userEvent.click(within(dialog).getByRole('button', { name: 'Remove link' }))
    await expect(await within(dialog).findAllByRole('listitem')).toHaveLength(40)
    const { top, bottom } = dialog.getBoundingClientRect()
    await expect(top).toBeGreaterThanOrEqual(0)
    await expect(bottom).toBeLessThanOrEqual(window.innerHeight)
    await expect(dialog.scrollTop).toBe(0)
    await expect(within(dialog).getByRole('button', { name: 'Close' })).toHaveFocus()
  },
}

/** Removing one record while another is still being added: the add still reports, with its Undo. */
export const RemoveWhileAdding: Story = {
  render: function RemoveWhileAddingStory(args) {
    const stock = useStockLinks()
    const [ids, setIDs] = useState(['wh-north', 'wh-east'])
    const [finishAdd, setFinishAdd] = useState<() => void>()
    return (
      <div className="grid gap-4">
        <LinkedRecords<ComboboxOption>
          {...sectionProps(args)}
          records={stock.warehouses.filter(({ value }) => ids.includes(value)).map((warehouse) => warehouseRecord(warehouse, true))}
          add={{
            label: 'Add warehouse',
            source: stock.warehouseSource,
            onAdd: (option) =>
              new Promise((resolve) => {
                setFinishAdd(() => () => {
                  setIDs((current) => [...current, option.value])
                  resolve('added')
                })
              }),
          }}
          onRemove={async (record) => setIDs((current) => current.filter((id) => id !== record.id))}
        />
        <Button variant="outline" className="justify-self-start" onClick={() => finishAdd?.()}>
          Finish the add
        </Button>
      </div>
    )
  },
  play: async ({ canvas, canvasElement, userEvent }) => {
    const body = portal(canvasElement)
    await userEvent.click(canvas.getByRole('button', { name: 'Add warehouse' }))
    await userEvent.click(await body.findByRole('option', { name: /South yard/ }, { timeout: 3000 }))
    await waitForPopoverToClose(canvasElement)
    await userEvent.click(canvas.getByRole('button', { name: 'Remove East dock' }))
    await userEvent.click(await body.findByRole('button', { name: 'Remove link' }))
    await waitFor(() => expect(body.queryByRole('alertdialog')).toBeNull())
    await userEvent.click(canvas.getByRole('button', { name: 'Finish the add' }))
    await waitFor(() => expect(canvas.getByRole('status')).toHaveTextContent('South yard added.'))
    await expect(canvas.getByRole('button', { name: 'Undo' })).toBeVisible()
  },
}

/** A person who may look but not change: no Add button and no ✕. Names still open the records. */
export const ReadOnly: Story = {
  render: (args) => <ProductWarehouses args={args} behavior={{ canAdd: false, canRemove: false }} />,
  play: async ({ canvas }) => {
    await expect(await canvas.findByRole('heading', { name: 'Warehouses 2' })).toBeInTheDocument()
    await expect(canvas.queryAllByRole('button')).toHaveLength(0)
    await expect(canvas.getByRole('link', { name: 'North depot' })).toBeInTheDocument()
  },
}

/** A person who may add but neither open nor remove. Names are plain text, there is no ✕, and an add shows its result without Undo. */
export const NamesWithoutAccess: Story = {
  render: (args) => <ProductWarehouses args={args} behavior={{ canOpen: false, canRemove: false }} />,
  play: async (context) => {
    const { canvas } = context
    await expect(await canvas.findByRole('heading', { name: 'Warehouses 2' })).toBeInTheDocument()
    await expect(canvas.queryAllByRole('link')).toHaveLength(0)
    await expect(canvas.getByText('North depot')).toBeInTheDocument()
    await expect(canvas.queryByRole('button', { name: /^Remove/ })).toBeNull()
    await pickOption(context, 'Add warehouse', /^South yard/)
    await waitFor(() => expect(canvas.getByRole('status')).toHaveTextContent('South yard added.'))
    await expect(await canvas.findByText('South yard')).toBeInTheDocument()
    await expect(canvas.queryByRole('button', { name: 'Undo' })).toBeNull()
  },
}

/** Nothing linked yet: a dashed box says so, and Add is still there. */
export const Empty: Story = {
  render: (args) => <ProductWarehouses args={args} productID="product-9" />,
  play: async ({ canvas }) => {
    await expect(await canvas.findByText('Nothing linked yet.')).toBeInTheDocument()
    await expect(canvas.getByRole('heading', { name: 'Warehouses 0' })).toBeInTheDocument()
    await expect(canvas.getByRole('button', { name: 'Add warehouse' })).toBeInTheDocument()
    await expect(canvas.queryByRole('list')).toBeNull()
  },
}

/** First load: three skeleton rows, the list marked busy, and no Add until the list is known. */
export const Loading: Story = {
  args: { isLoading: true },
  play: async ({ canvas, canvasElement }) => {
    await expect(canvas.getAllByTestId('linked-record-skeleton')).toHaveLength(3)
    await expect(canvasElement.querySelector('[aria-busy="true"]')).not.toBeNull()
    await expect(canvas.queryByRole('button')).toBeNull()
  },
}

/** The list itself could not load: the message and a way to try again, with no count and no Add. */
export const LoadFailed: Story = {
  args: { error: 'Warehouses could not be loaded. Check your connection and try again.', onRetry: fn() },
  play: async ({ canvas, userEvent, args }) => {
    await expect(canvas.getByRole('alert')).toHaveTextContent('Warehouses could not be loaded.')
    await expect(canvas.queryByRole('button', { name: /^Add/ })).toBeNull()
    await userEvent.click(canvas.getByRole('button', { name: 'Try again' }))
    await expect(args.onRetry).toHaveBeenCalledOnce()
  },
}

/** Names, codes, and descriptions that are far too long wrap in full inside a narrow column. Nothing is cut off, and the ✕ stays inside its row. */
export const LongNames: Story = {
  decorators: [
    (Story) => (
      <div className="w-72">
        <Story />
      </div>
    ),
  ],
  args: { records: LONG_RECORDS, onRemove: fn(async () => {}) },
  play: async ({ canvas }) => {
    const section = canvas.getByRole('region', { name: /^Warehouses/ })
    await expect(section.scrollWidth).toBeLessThanOrEqual(section.clientWidth)
    for (const row of canvas.getAllByRole('listitem')) {
      await expect(row.scrollWidth).toBeLessThanOrEqual(row.clientWidth)
      const remove = within(row).getByRole('button')
      await expect(rect(remove).right).toBeLessThanOrEqual(rect(row).right)
    }
  },
}

/** In the dark theme. */
export const Dark: Story = {
  globals: { theme: 'dark' },
  render: (args) => <ProductWarehouses args={args} />,
  play: async (context) => {
    const { canvas } = context
    await expect(await canvas.findByRole('heading', { name: 'Warehouses 2' })).toBeInTheDocument()
    await pickOption(context, 'Add warehouse', /^South yard/)
    await waitFor(() => expect(canvas.getByRole('status')).toHaveTextContent('South yard added.'))
  },
}

/** Right to left, with every string in Arabic. The heading and names start at the right, Add and the ✕ move to the left. */
export const RightToLeft: Story = {
  globals: { direction: 'rtl' },
  render: () => (
    <LinkedRecords
      title="المستودعات"
      records={ARABIC_WAREHOUSES.map(({ id, name, code, description }) => ({
        id,
        name,
        code,
        description,
        link: <a href={`#${id}`} />,
      }))}
      add={{
        label: 'إضافة مستودع',
        source: arabicWarehouseSource,
        onAdd: async () => 'added',
      }}
      onRemove={async () => {}}
      removalNote={(record) => `لن يتوقف ${record.name} عن العمل، وإنما يُزال الرابط فقط.`}
      labels={ARABIC_LABELS}
    />
  ),
  play: async ({ canvas, canvasElement, userEvent }) => {
    const heading = await canvas.findByRole('heading', { name: /^المستودعات/ })
    await expect(rect(canvas.getByRole('button', { name: 'إضافة مستودع' })).right).toBeLessThan(rect(heading).left)
    const row = canvas.getByRole('link', { name: 'مستودع الشمال' }).closest('li') as HTMLElement
    const remove = within(row).getByRole('button', { name: 'إزالة مستودع الشمال' })
    await expect(rect(remove).right).toBeLessThan(rect(within(row).getByRole('link')).left)
    await userEvent.click(remove)
    const dialog = await portal(canvasElement).findByRole('alertdialog', { name: 'إزالة مستودع الشمال؟' })
    await expect(within(dialog).getByRole('button', { name: 'إبقاء' })).toHaveFocus()
    await userEvent.click(within(dialog).getByRole('button', { name: 'إبقاء' }))
    await waitFor(() => expect(portal(canvasElement).queryByRole('alertdialog')).toBeNull())
    await waitFor(() => expect(remove).toHaveFocus())
  },
}
