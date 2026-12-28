import type { Meta, StoryObj } from '@storybook/react-vite'
import { Ban, ClipboardCheck, type LucideIcon, Package, Printer, Truck } from 'lucide-react'
import { useRef, useState } from 'react'
import { expect, fn, waitFor, within } from 'storybook/test'

import type { ComboboxOption } from '@/components/Combobox/comboboxTypes'
import { RowActions } from '@/components/RowActions/RowActions'
import { StatusChip } from '@/components/StatusChip/StatusChip'
import { Button } from '@/components/ui/button'
import { createFakeSource } from '@/storyKit/fakeSource'
import { makeCustomers, makeProducts, WAREHOUSES } from '@/storyKit/orderEntryData'
import { portal, waitForMenuToClose, waitForPopoverToClose } from '@/storyKit/portal'
import { withQueryClient } from '@/storyKit/withQueryClient'

import { EditableCell, type EditableCellProps } from './EditableCell'

const LABEL = 'Warehouse for order SO-1042'
const SAVE_LATENCY_MS = 150
const REFUSAL = 'The stock service did not answer, so the warehouse was not changed. Try again in a minute.'

const nameWith = (value: string) => `${LABEL}: ${value}`
const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms))

type SaveHandler = (option: ComboboxOption) => Promise<void>

const onSave = fn<SaveHandler>(async () => {})
const refuseOnce = fn<SaveHandler>(async () => {})

const warehouseSource = createFakeSource({
  key: ['editable-cell-warehouses'],
  items: () => WAREHOUSES,
  toOption: (option) => option,
  searchText: (option) => option.label,
})

function SavedCell({ onSave: save, ...props }: EditableCellProps<ComboboxOption>) {
  const [saved, setSaved] = useState({ value: props.value, valueLabel: props.valueLabel })
  return (
    <div className="w-60">
      <EditableCell
        {...props}
        {...saved}
        onSave={
          save == null
            ? undefined
            : async (option) => {
                await save(option)
                setSaved({ value: option.value, valueLabel: option.label })
              }
        }
      />
    </div>
  )
}

function HeldSave({ onSave: record, ...props }: EditableCellProps<ComboboxOption>) {
  const [value, setValue] = useState(props.value)
  const finish = useRef<(() => void) | null>(null)
  return (
    <div className="grid w-60 gap-4">
      <EditableCell
        {...props}
        value={value}
        onSave={(option) => {
          void record?.(option)
          return new Promise<void>((resolve) => {
            finish.current = () => {
              setValue(option.value)
              resolve()
            }
          })
        }}
      />
      <Button size="sm" variant="outline" className="justify-self-start" onClick={() => finish.current?.()}>
        Finish saving
      </Button>
    </div>
  )
}

function RefusedCell({ onSave: save, ...props }: EditableCellProps<ComboboxOption>) {
  const [value, setValue] = useState(props.value)
  return (
    <div data-testid="cell-box" className="w-fit">
      <EditableCell
        {...props}
        value={value}
        onSave={async (option) => {
          await save?.(option)
          setValue(option.value)
        }}
      />
    </div>
  )
}

type Stage = 'new' | 'picked' | 'packed' | 'shipped'
type Order = { number: string; customer: string; item: string; warehouseID: string; stage: Stage; isOnHold: boolean }

const CUSTOMERS = makeCustomers(4)
const PRODUCTS = makeProducts(4)
const INITIAL_STAGES: Stage[] = ['new', 'new', 'picked', 'packed']
const INITIAL_WAREHOUSES = ['wh-east', 'wh-north', 'wh-west', 'wh-south']

const INITIAL_ORDERS: Order[] = INITIAL_STAGES.map((stage, index) => ({
  number: `SO-${1042 + index}`,
  customer: CUSTOMERS[index]?.name ?? '',
  item: PRODUCTS[index]?.name ?? '',
  warehouseID: INITIAL_WAREHOUSES[index] ?? '',
  stage,
  isOnHold: false,
}))

const STAGE_LABEL: Record<Stage, string> = { new: 'New', picked: 'Picked', packed: 'Packed', shipped: 'Shipped' }

const NEXT_STEP: Record<Stage, { label: string; icon: LucideIcon; stage: Stage; disabledReason?: string }> = {
  new: { label: 'Pick', icon: ClipboardCheck, stage: 'picked' },
  picked: { label: 'Pack', icon: Package, stage: 'packed' },
  packed: { label: 'Ship', icon: Truck, stage: 'shipped' },
  shipped: { label: 'Ship', icon: Truck, stage: 'shipped', disabledReason: 'Already shipped' },
}

const HEADER = 'whitespace-nowrap px-4 py-2.5 font-medium'
const PLAIN_CELL = 'whitespace-nowrap px-4 py-2 align-top'

function OrdersTable({ failsFor }: { failsFor?: string }) {
  const [orders, setOrders] = useState(INITIAL_ORDERS)
  const update = (number: string, change: Partial<Order>) =>
    setOrders((current) => current.map((order) => (order.number === number ? { ...order, ...change } : order)))

  return (
    <div
      role="region"
      aria-label="Open orders table"
      tabIndex={0}
      className="overflow-x-auto rounded-lg border outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50"
    >
      <table className="w-full text-sm">
        <caption className="sr-only">Open orders</caption>
        <thead className="bg-muted text-muted-foreground">
          <tr>
            <th scope="col" className={`${HEADER} text-start`}>Order</th>
            <th scope="col" className={`${HEADER} text-start`}>Customer</th>
            <th scope="col" className={`${HEADER} text-start`}>Item</th>
            <th scope="col" className={`${HEADER} text-start`}>Warehouse</th>
            <th scope="col" className={`${HEADER} text-start`}>Stage</th>
            <th scope="col" className={`${HEADER} text-start`}>Status</th>
            <th scope="col" className={`${HEADER} text-end`}>Actions</th>
          </tr>
        </thead>
        <tbody className="divide-y">
          {orders.map((order) => {
            const step = NEXT_STEP[order.stage]
            return (
              <tr key={order.number} className="transition-colors hover:bg-muted/50 motion-reduce:transition-none">
                <td className={PLAIN_CELL}>
                  <div className="flex h-8 items-center">
                    <a
                      href={`#${order.number}`}
                      className="rounded-sm font-medium text-primary-deep underline-offset-4 outline-none hover:underline focus-visible:underline focus-visible:ring-[3px] focus-visible:ring-ring/50"
                    >
                      {order.number}
                    </a>
                  </div>
                </td>
                <td className={PLAIN_CELL}>
                  <div className="flex h-8 items-center">{order.customer}</div>
                </td>
                <td className={PLAIN_CELL}>
                  <div className="flex h-8 items-center">{order.item}</div>
                </td>
                <td className="min-w-48 px-4 py-2 align-top">
                  <EditableCell
                    label={`Warehouse for order ${order.number}`}
                    value={order.warehouseID}
                    choices={WAREHOUSES}
                    disabledReason={order.stage === 'shipped' ? 'Shipped orders cannot change warehouse.' : undefined}
                    onSave={async (option) => {
                      await wait(SAVE_LATENCY_MS)
                      if (order.number === failsFor) throw new Error(REFUSAL)
                      update(order.number, { warehouseID: option.value })
                    }}
                  />
                </td>
                <td className={PLAIN_CELL}>
                  <div className="flex h-8 items-center">{STAGE_LABEL[order.stage]}</div>
                </td>
                <td className="px-4 py-2 align-top">
                  <div className="flex h-8 items-center">
                    <StatusChip
                      label={order.isOnHold ? 'On hold' : 'Open'}
                      tone={order.isOnHold ? 'warning' : 'success'}
                      actionLabel={order.isOnHold ? 'Resume' : 'Hold'}
                      actionTone={order.isOnHold ? 'success' : 'warning'}
                      onAction={() => update(order.number, { isOnHold: !order.isOnHold })}
                    />
                  </div>
                </td>
                <td className="px-4 py-2 align-top">
                  <div className="flex h-8 items-center justify-end">
                    <RowActions
                      label={`Actions for order ${order.number}`}
                      maxInline={1}
                      actions={[
                        {
                          id: 'next',
                          label: step.label,
                          icon: step.icon,
                          disabledReason: step.disabledReason,
                          onSelect: () => update(order.number, { stage: step.stage }),
                        },
                        { id: 'print', label: 'Print label', icon: Printer },
                        { id: 'cancel', label: 'Cancel order', icon: Ban, tone: 'danger', startsGroup: true },
                      ]}
                    />
                  </div>
                </td>
              </tr>
            )
          })}
        </tbody>
      </table>
    </div>
  )
}

const meta = {
  title: 'Components/EditableCell',
  component: EditableCell<ComboboxOption>,
  parameters: {
    layout: 'centered',
    docs: {
      description: {
        component: [
          'A table value you change where you read it. At rest it is text with a small chevron, so it is clear which columns can be changed. Pressing it opens the choices; picking one shows the new value at once with a spinner, saves it, and says "saved" to screen readers. If the save fails, the old value comes back and a small panel on the cell gives the reason, with "Try again" to repeat the same pick and "Keep …" to leave things as they were. The table does not move.',
          'Leave out `onSave` and the cell is plain text: that is how a person without permission sees it. Give `disabledReason` when the value cannot change right now; the chevron becomes a lock, and the cell stays focusable so the reason shows on hover, focus, and press. Choosing the value it already has saves nothing. Pass a list for a bounded set of choices, or a source for one that grows.',
          '**State.** The cell owns the pick in flight, the last failure, and the saved announcement. The caller owns `value` and updates it before `onSave` resolves; the cell never keeps a value of its own. An answer that arrives after the cell unmounted is ignored.',
          '**Optimization.** A list costs nothing until the cell opens. A server source fetches its first page when the cell mounts, but cells that share a source share one cached page, so a column of them makes one request.',
        ].join('\n\n'),
      },
    },
  },
  tags: ['autodocs'],
  decorators: [withQueryClient],
  argTypes: {
    value: { control: 'text' },
    valueLabel: { control: 'text' },
    disabledReason: { control: 'text' },
    choices: { control: false },
    onSave: { control: false },
  },
  args: { label: LABEL, value: 'wh-east', choices: WAREHOUSES, onSave },
  render: (args) => <SavedCell key={args.value} {...args} />,
  beforeEach: () => {
    onSave.mockClear()
  },
} satisfies Meta<typeof EditableCell<ComboboxOption>>

export default meta
type Story = StoryObj<typeof meta>

/** A pick saves and is announced. Picking the value it already has saves nothing. The chevron is quiet until the cell has focus. */
export const Default: Story = {
  play: async ({ args, canvas, canvasElement, userEvent }) => {
    const body = portal(canvasElement)
    const trigger = canvas.getByRole('button', { name: nameWith('East dock') })
    await expect(trigger.querySelector('svg')).toBeVisible()

    await userEvent.click(trigger)
    await userEvent.click(await body.findByRole('option', { name: /North depot/ }))
    await expect(args.onSave).toHaveBeenCalledWith(expect.objectContaining({ value: 'wh-north' }))
    await waitFor(() => expect(canvas.getByRole('status')).toHaveTextContent('Warehouse for order SO-1042 saved.'))
    const saved = canvas.getByRole('button', { name: nameWith('North depot') })
    await waitFor(() => expect(saved).toHaveFocus())

    await userEvent.click(saved)
    await userEvent.click(await body.findByRole('option', { name: /North depot/ }))
    await waitForPopoverToClose(canvasElement)
    await expect(args.onSave).toHaveBeenCalledOnce()
    await waitFor(() => expect(saved).toHaveFocus())
  },
}

/** While a pick is saved, the new value shows with a spinner, presses are ignored, and focus stays on the cell. The save here waits for the button, so it never races the test. */
export const Saving: Story = {
  render: (args) => <HeldSave {...args} />,
  play: async ({ args, canvas, canvasElement, userEvent }) => {
    const body = portal(canvasElement)
    await userEvent.click(canvas.getByRole('button', { name: nameWith('East dock') }))
    await userEvent.click(await body.findByRole('option', { name: /North depot/ }))

    const saving = await canvas.findByRole('button', { name: nameWith('North depot') })
    await expect(saving).toHaveAttribute('aria-busy', 'true')
    await expect(saving.querySelector('.animate-spin')).not.toBeNull()
    await waitFor(() => expect(saving).toHaveFocus())
    await userEvent.click(saving)
    await userEvent.keyboard('{Enter}')
    await expect(body.queryByRole('listbox')).toBeNull()
    await expect(saving).toHaveFocus()
    await expect(args.onSave).toHaveBeenCalledOnce()
    await expect(canvas.getByRole('status')).toBeEmptyDOMElement()

    await userEvent.click(canvas.getByRole('button', { name: 'Finish saving' }))
    await waitFor(() => expect(canvas.getByRole('status')).toHaveTextContent('Warehouse for order SO-1042 saved.'))
    await expect(canvas.getByRole('button', { name: nameWith('North depot') })).not.toHaveAttribute('aria-busy')
  },
}

/** A refused save puts the old value back and says why under it, without widening the column. Focus stays on the cell. "Try again" repeats the same pick. */
export const SaveFails: Story = {
  args: { onSave: refuseOnce },
  render: (args) => <RefusedCell {...args} />,
  beforeEach: () => {
    refuseOnce.mockReset()
    refuseOnce.mockRejectedValueOnce(new Error(REFUSAL))
    refuseOnce.mockResolvedValue(undefined)
  },
  play: async ({ args, canvas, canvasElement, userEvent }) => {
    const body = portal(canvasElement)
    const box = canvas.getByTestId('cell-box')
    const { width, height } = box.getBoundingClientRect()

    await userEvent.click(canvas.getByRole('button', { name: nameWith('East dock') }))
    await userEvent.click(await body.findByRole('option', { name: /North depot/ }))

    const alert = await canvas.findByRole('alert')
    await expect(alert).toHaveTextContent(REFUSAL)
    const trigger = canvas.getByRole('button', { name: nameWith('East dock') })
    await expect(trigger).not.toHaveAttribute('aria-busy')
    await waitFor(() => expect(trigger).toHaveFocus())
    await expect(canvas.getByRole('status')).toBeEmptyDOMElement()
    await expect(box.getBoundingClientRect().width).toBeCloseTo(width, 1)
    await expect(box.getBoundingClientRect().height).toBeCloseTo(height, 1)

    await userEvent.tab()
    await expect(canvas.getByRole('button', { name: 'Try again' })).toHaveFocus()
    await userEvent.keyboard('{Enter}')
    await expect(args.onSave).toHaveBeenCalledTimes(2)
    await expect(args.onSave).toHaveBeenLastCalledWith(expect.objectContaining({ value: 'wh-north' }))
    await waitFor(() => expect(canvas.getByRole('status')).toHaveTextContent('Warehouse for order SO-1042 saved.'))
    await expect(canvas.queryByRole('alert')).toBeNull()
    await expect(canvas.getByRole('button', { name: nameWith('North depot') })).toHaveFocus()
  },
}

/** After a failed save, "Keep …" or Escape closes the panel and the old value stays. */
export const KeepAfterFailure: Story = {
  ...SaveFails,
  play: async ({ args, canvas, canvasElement, userEvent }) => {
    const body = portal(canvasElement)
    await userEvent.click(canvas.getByRole('button', { name: nameWith('East dock') }))
    await userEvent.click(await body.findByRole('option', { name: /North depot/ }))
    await userEvent.click(await canvas.findByRole('button', { name: 'Keep East dock' }))
    await waitFor(() => expect(canvas.queryByRole('alert')).toBeNull())
    await expect(args.onSave).toHaveBeenCalledOnce()
    await expect(canvas.getByRole('button', { name: nameWith('East dock') })).toHaveFocus()
  },
}

/** No value shows a muted "Not set" and still opens its choices. */
export const NotSet: Story = {
  args: { value: undefined },
  play: async ({ args, canvas, canvasElement, userEvent }) => {
    const trigger = canvas.getByRole('button', { name: nameWith('Not set') })
    await expect(within(trigger).getByText('Not set')).toHaveClass('text-muted-foreground')
    await userEvent.click(trigger)
    await userEvent.click(await portal(canvasElement).findByRole('option', { name: /East dock/ }))
    await expect(args.onSave).toHaveBeenCalledWith(expect.objectContaining({ value: 'wh-east' }))
    await expect(await canvas.findByRole('button', { name: nameWith('East dock') })).toBeVisible()
  },
}

/** When the value cannot change right now, the cell looks the same without its chevron and says why on hover, focus, or press. */
export const Unavailable: Story = {
  args: { disabledReason: 'Shipped orders cannot change warehouse.' },
  play: async ({ args, canvas, canvasElement, userEvent }) => {
    const body = portal(canvasElement)
    const cell = canvas.getByRole('button', { name: nameWith('East dock') })
    await expect(cell).toHaveAttribute('aria-disabled', 'true')
    await expect(cell.querySelector('.lucide-lock')).toBeVisible()
    cell.focus()
    await waitFor(() => expect(body.getByRole('tooltip')).toHaveTextContent('Shipped orders cannot change warehouse.'))
    await userEvent.keyboard('{Enter} ')
    await userEvent.click(cell)
    await expect(body.queryByRole('listbox')).toBeNull()
    await expect(args.onSave).not.toHaveBeenCalled()
    await expect(cell).toHaveFocus()
    await expect(body.getByRole('tooltip')).toHaveTextContent('Shipped orders cannot change warehouse.')
  },
}

/** Without `onSave` the value is plain text, as someone without permission sees it. */
export const ReadOnly: Story = {
  args: { onSave: undefined },
  play: async ({ canvas }) => {
    await expect(canvas.getByText('East dock')).toBeVisible()
    await expect(canvas.queryByRole('button')).toBeNull()
  },
}

/** For choices that live on a server, pass a source and the value's text. Opens, searches, and saves like the list version. */
export const ServerChoices: Story = {
  args: { choices: warehouseSource, valueLabel: 'East dock' },
  play: async ({ args, canvas, canvasElement, userEvent }) => {
    await userEvent.click(canvas.getByRole('button', { name: nameWith('East dock') }))
    await userEvent.click(await portal(canvasElement).findByRole('option', { name: /West hub/ }, { timeout: 3000 }))
    await expect(args.onSave).toHaveBeenCalledWith(expect.objectContaining({ value: 'wh-west' }))
    await waitFor(() => expect(canvas.getByRole('status')).toHaveTextContent('Warehouse for order SO-1042 saved.'))
    await expect(canvas.getByRole('button', { name: nameWith('West hub') })).toBeVisible()
  },
}

/** The value can change without this cell, such as when the table refreshes. The new text comes with it. */
export const ChangedElsewhere: Story = {
  render: function ChangedElsewhereStory(args) {
    const [warehouse, setWarehouse] = useState({ value: 'wh-east', label: 'East dock' })
    return (
      <div className="grid w-60 gap-4">
        <EditableCell {...args} choices={warehouseSource} value={warehouse.value} valueLabel={warehouse.label} />
        <Button size="sm" variant="outline" className="justify-self-start" onClick={() => setWarehouse({ value: 'wh-central', label: 'Central store' })}>
          Refresh the table
        </Button>
      </div>
    )
  },
  play: async ({ canvas, userEvent }) => {
    await expect(canvas.getByRole('button', { name: nameWith('East dock') })).toBeVisible()
    await userEvent.click(canvas.getByRole('button', { name: 'Refresh the table' }))
    await expect(canvas.getByRole('button', { name: nameWith('Central store') })).toBeVisible()
  },
}

/** Quick actions in a table: change a warehouse, press a status chip, or press the next step. Each works in place and keeps focus where it was. */
export const QuickActionsTable: Story = {
  parameters: { layout: 'padded' },
  render: () => <OrdersTable />,
  play: async ({ canvas, canvasElement, userEvent }) => {
    const body = portal(canvasElement)
    const table = canvas.getByRole('table', { name: 'Open orders' })
    const rowOf = (number: string) => within(within(table).getByRole('row', { name: new RegExp(number) }))
    const row = rowOf('SO-1042')

    const link = row.getByRole('link', { name: 'SO-1042' })
    await expect(link).toHaveAttribute('href', '#SO-1042')
    await expect(getComputedStyle(link).textDecorationLine).toBe('none')

    await userEvent.click(row.getByRole('button', { name: 'Warehouse for order SO-1042: East dock' }))
    await userEvent.click(await body.findByRole('option', { name: /West hub/ }))
    await waitFor(() => expect(row.getByRole('status')).toHaveTextContent('Warehouse for order SO-1042 saved.'))
    await expect(row.getByRole('button', { name: 'Warehouse for order SO-1042: West hub' })).toBeVisible()
    await expect(rowOf('SO-1043').getByRole('button', { name: 'Warehouse for order SO-1043: North depot' })).toBeVisible()

    await userEvent.click(row.getByRole('button', { name: 'Open, Hold' }))
    await expect(row.getByRole('button', { name: 'On hold, Resume' })).toHaveFocus()

    await userEvent.click(row.getByRole('button', { name: 'Pick' }))
    await expect(row.getByRole('button', { name: 'Pack' })).toHaveFocus()
    await expect(row.getByText('Picked')).toBeVisible()
    await userEvent.click(row.getByRole('button', { name: 'Pack' }))
    await expect(row.getByRole('button', { name: 'Ship' })).toHaveFocus()
    await expect(row.getByText('Packed')).toBeVisible()
    await userEvent.click(row.getByRole('button', { name: 'Ship' }))
    await expect(row.getByText('Shipped')).toBeVisible()
    await expect(row.getByRole('button', { name: 'Ship' })).toHaveAttribute('aria-disabled', 'true')
    await expect(row.getByRole('button', { name: 'Ship' })).toHaveFocus()
    await expect(row.getByRole('button', { name: 'Warehouse for order SO-1042: West hub' })).toHaveAttribute('aria-disabled', 'true')
    await expect(rowOf('SO-1043').getByText('New')).toBeVisible()

    await userEvent.click(rowOf('SO-1043').getByRole('button', { name: 'More actions' }))
    await waitFor(() => expect(body.getByRole('menuitem', { name: 'Print label' })).toBeVisible())
    await expect(body.getByRole('menuitem', { name: 'Cancel order' })).toBeVisible()
    await userEvent.keyboard('{Escape}')
    await waitForMenuToClose(canvasElement)
  },
}

/** The reason opens over the table, even from the last row of a table that scrolls sideways, so no row or column moves. */
export const SaveFailsInATable: Story = {
  parameters: { layout: 'padded' },
  render: () => <OrdersTable failsFor="SO-1045" />,
  play: async ({ canvas, canvasElement, userEvent }) => {
    const table = canvas.getByRole('table', { name: 'Open orders' })
    const { height } = table.getBoundingClientRect()
    await userEvent.click(canvas.getByRole('button', { name: 'Warehouse for order SO-1045: South yard' }))
    await userEvent.click(await portal(canvasElement).findByRole('option', { name: /East dock/ }))
    await waitForPopoverToClose(canvasElement)

    const panel = await canvas.findByRole('group', { name: 'Warehouse for order SO-1045 not saved' })
    await expect(table.getBoundingClientRect().height).toBeCloseTo(height, 0)
    const retry = within(panel).getByRole('button', { name: 'Try again' })
    await waitFor(() => {
      const { left, top, width, height: tall } = retry.getBoundingClientRect()
      expect(document.elementFromPoint(left + width / 2, top + tall / 2)).toBe(retry)
    })
  },
}

/** The dark theme. */
export const Dark: Story = { globals: { theme: 'dark' } }

/** Mirrored for right-to-left layouts. */
export const RightToLeft: Story = { globals: { direction: 'rtl' } }
