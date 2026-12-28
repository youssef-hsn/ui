import type { Meta, StoryObj } from '@storybook/react-vite'
import { useEffect, useRef, useState } from 'react'
import { expect, fn, waitFor, within } from 'storybook/test'

import { makeTeammates } from '@/storyKit/teammates'

import { describeEvent } from './describeEvent'
import { HistoryPanel, type HistoryPanelProps } from './HistoryPanel'
import type { AuditEvent, HistoryEntry, HistoryVocabulary } from './historyTypes'

const [NADIA, TOMASZ, PRIYA] = makeTeammates().map(({ name }) => name)

const formatAed = (value: unknown) => `AED ${Number(value).toFixed(2)}`

const VOCABULARY: HistoryVocabulary = {
  actions: {
    'product.created': 'Product created',
    'product.updated': 'Product updated',
    'warehouse.updated': 'Warehouse updated',
    'link.added': 'Link added',
  },
  fields: {
    reorderPoint: { label: 'Reorder point' },
    unitPrice: { label: 'Unit price', format: formatAed },
    isBackorderable: { label: 'Backorders allowed' },
    doorCode: { label: 'Door code', isHidden: true },
    tags: { label: 'Tags' },
    certifications: { label: 'Certifications' },
    warehouses: { label: 'Warehouses' },
    onHand: { label: 'On hand' },
  },
}

const GST_TIME = new Intl.DateTimeFormat('en-GB', {
  day: '2-digit',
  month: '2-digit',
  year: 'numeric',
  hour: '2-digit',
  minute: '2-digit',
  hourCycle: 'h23',
  timeZone: 'Asia/Dubai',
})

const GST_TIME_ARABIC = new Intl.DateTimeFormat('ar-AE-u-nu-latn', {
  day: '2-digit',
  month: '2-digit',
  year: 'numeric',
  hour: '2-digit',
  minute: '2-digit',
  hourCycle: 'h23',
  timeZone: 'Asia/Dubai',
})

const formatGst = (occurredAt: string) => GST_TIME.format(new Date(occurredAt))

const describeAll = (events: AuditEvent[], vocabulary = VOCABULARY): HistoryEntry[] =>
  events.map((event) => describeEvent(event, vocabulary))

const itemsOf = (list: HTMLElement) => Array.from(list.children) as HTMLElement[]

const PRODUCT_EVENTS: AuditEvent[] = [
  {
    id: 'product-event-5',
    action: 'product.updated',
    occurredAt: '2026-06-18T05:42:00.000Z',
    actorName: NADIA,
    reason: 'Supplier raised the price',
    changes: {
      reorderPoint: { before: 20, after: 35 },
      unitPrice: { before: 12.5, after: 13.75 },
      isBackorderable: { before: false, after: true },
    },
  },
  {
    id: 'product-event-4',
    action: 'link.added',
    occurredAt: '2026-06-16T11:15:00.000Z',
    actorName: TOMASZ,
    about: { label: 'North depot', link: <a href="#warehouse-north-depot" /> },
    changes: {},
  },
  {
    id: 'product-event-3',
    action: 'price_list.archived',
    occurredAt: '2026-06-10T08:00:00.000Z',
    changes: {},
  },
  {
    id: 'product-event-2',
    action: 'product.updated',
    occurredAt: '2026-06-04T07:30:00.000Z',
    actorName: PRIYA,
    changes: { reorderPoint: { before: null, after: 20 } },
  },
  {
    id: 'product-event-1',
    action: 'product.created',
    occurredAt: '2026-06-01T06:00:00.000Z',
    actorName: NADIA,
    changes: {},
  },
]

const LINK_EVENT: Omit<AuditEvent, 'about'> = {
  id: 'link-event-1',
  action: 'link.added',
  occurredAt: '2026-06-16T11:15:00.000Z',
  actorName: TOMASZ,
  reason: 'Moved stock closer to the workshop',
  changes: {},
}

const describeLink = (about: AuditEvent['about']) => describeEvent({ ...LINK_EVENT, about }, VOCABULARY)

const pageOf = (page: number): AuditEvent[] =>
  Array.from({ length: 3 }, (_, index) => {
    const number = page * 3 + index
    return {
      id: `paged-event-${number}`,
      action: 'product.updated',
      occurredAt: `2026-06-${String(28 - number * 2).padStart(2, '0')}T06:00:00.000Z`,
      actorName: [NADIA, TOMASZ, PRIYA][number % 3],
      changes: { reorderPoint: { before: 55 - number * 5, after: 60 - number * 5 } },
    }
  })

const PAGES = [pageOf(0), pageOf(1), pageOf(2)]

const PAGE_DELAY_MS = 250

function PagedHistory({ onLoadMore, ...props }: HistoryPanelProps) {
  const [loadedPages, setLoadedPages] = useState(1)
  const [isLoadingMore, setIsLoadingMore] = useState(false)
  const timerRef = useRef<number>(undefined)
  useEffect(() => () => window.clearTimeout(timerRef.current), [])

  const loadMore = () => {
    onLoadMore?.()
    setIsLoadingMore(true)
    timerRef.current = window.setTimeout(() => {
      setLoadedPages((pages) => pages + 1)
      setIsLoadingMore(false)
    }, PAGE_DELAY_MS)
  }

  return (
    <HistoryPanel
      {...props}
      entries={describeAll(PAGES.slice(0, loadedPages).flat())}
      hasMore={loadedPages < PAGES.length}
      isLoadingMore={isLoadingMore}
      onLoadMore={loadMore}
    />
  )
}

const LONG_CODE = 'Pallet-LowerBay-AisleFourteen-RackSeven-ShelfThree-PositionTwelve-NorthWingExtension-Overflow'

const LONG_EVENTS: AuditEvent[] = [
  {
    id: 'long-event-1',
    action: 'product.updated',
    occurredAt: '2026-06-18T05:42:00.000Z',
    actorName: 'Maximilian Alexander Vandenberghe-Oyelaran',
    reason: `Moved to ${LONG_CODE} after the quarterly recount, because the supplier changed the carton size twice in one week`,
    about: { label: `Warehouse ${LONG_CODE}`, link: <a href="#long-warehouse" /> },
    changes: {
      location: { before: LONG_CODE, after: `${LONG_CODE}-Annex` },
      tags: { before: [LONG_CODE], after: [`${LONG_CODE}-Annex`, 'Fragile'] },
      supplierNotes: {
        before: 'Ships in cartons of twelve, handle with care and keep away from direct sunlight at all times',
        after: 'Ships in cartons of twenty-four, handle with care and keep away from direct sunlight at all times',
      },
    },
  },
]

const ARABIC_VOCABULARY: HistoryVocabulary = {
  actions: { 'product.updated': 'تم تحديث المنتج', 'product.created': 'تم إنشاء المنتج' },
  fields: {
    reorderPoint: { label: 'نقطة إعادة الطلب' },
    unitPrice: { label: 'سعر الوحدة', format: formatAed },
    tags: { label: 'الوسوم' },
  },
  words: { yes: 'نعم', no: 'لا', changed: 'تم التغيير' },
}

const ARABIC_EVENTS: AuditEvent[] = [
  {
    id: 'arabic-event-3',
    action: 'product.updated',
    occurredAt: '2026-06-18T05:42:00.000Z',
    actorName: 'نادية رحمن',
    reason: 'رفع المورّد السعر',
    changes: { reorderPoint: { before: 20, after: 35 }, unitPrice: { before: 12.5, after: 13.75 } },
  },
  {
    id: 'arabic-event-2',
    action: 'product.updated',
    occurredAt: '2026-06-16T11:15:00.000Z',
    changes: { tags: { before: ['هش', 'ثقيل'], after: ['هش', 'كبير'] } },
  },
  {
    id: 'arabic-event-1',
    action: 'product.created',
    occurredAt: '2026-06-01T06:00:00.000Z',
    actorName: 'سلمى حداد',
    changes: {},
  },
]

const ARABIC_LABELS: HistoryPanelProps['labels'] = {
  title: 'السجل',
  noChanges: 'لا توجد تغييرات بعد.',
  loading: 'جارٍ تحميل السجل…',
  emptyValue: 'فارغ',
  by: 'بواسطة',
  system: 'النظام',
  reason: 'السبب:',
  changedTo: 'تغيّر إلى',
  listAddedFirst: (field) => `${field}، تمت إضافة:`,
  listAdded: 'تمت إضافة:',
  listRemovedFirst: (field) => `${field}، تمت إزالة:`,
  listRemoved: 'تمت إزالة:',
  showEarlier: 'عرض التغييرات الأقدم',
  retry: 'حاول مرة أخرى',
}

const LOAD_ERROR = 'Earlier changes could not be loaded. The history service did not answer in time.'

const meta = {
  title: 'Components/HistoryPanel',
  component: HistoryPanel,
  decorators: [
    (Story) => (
      <div className="w-full max-w-xl">
        <Story />
      </div>
    ),
  ],
  parameters: {
    layout: 'padded',
    docs: {
      description: {
        component: [
          'Who changed what, when, and why, in words. Each entry gives the action and, when it is about another record, a link to it; then the time and who did it; the reason when the person was asked; and the fields that changed, one line each.',
          'A value that changed reads `Reorder point: 20 → 35`, before muted and after plain. A list reads `Tags, added: Fragile. Removed: Heavy.` A change is never red or green, because it is not good or bad. A field whose value must stay private says only that it changed.',
          '**State.** The panel owns nothing that outlives a render except where focus goes: to the heading after Try again, and to the first new entry when the last page arrives and the button goes away. The caller owns `entries`, the paging flags and the callbacks. Turn stored events into entries with `describeEvent(event, vocabulary)`, which writes codes and raw values as words and drops fields that did not really change.',
          '**Optimization.** Pages are appended, so earlier entries keep their keys and their DOM. The default time formatter is built once. Nothing is sorted or filtered here: the server’s order and paging are the only source of truth.',
        ].join('\n\n'),
      },
    },
  },
  tags: ['autodocs'],
  argTypes: {
    entries: { control: 'object' },
    formatTime: { control: false },
    onRetry: { control: false },
    onLoadMore: { control: false },
    labels: { control: 'object' },
  },
  args: {
    entries: describeAll(PRODUCT_EVENTS),
    formatTime: formatGst,
    onRetry: fn(),
    onLoadMore: fn(),
  },
} satisfies Meta<typeof HistoryPanel>

export default meta
type Story = StoryObj<typeof meta>

/** Newest first, one entry each. Every value sits in its own `bdi`, so numbers and dates keep their order in right-to-left text. The time is a `time` element with its ISO value, and the first entry is written by `formatTime`, not by the machine's locale. */
export const Default: Story = {
  play: async ({ canvas }) => {
    const list = canvas.getByRole('list', { name: 'History' })
    const items = itemsOf(list)
    await expect(items).toHaveLength(5)
    const [latest, linked, system, firstSet] = items as [HTMLElement, HTMLElement, HTMLElement, HTMLElement]

    const time = latest.querySelector('time')
    await expect(time).toHaveAttribute('datetime', '2026-06-18T05:42:00.000Z')
    await expect(time).toHaveTextContent('18/06/2026, 09:42')
    await expect(latest).toHaveTextContent('Product updated')
    await expect(latest).toHaveTextContent('By Nadia Rahman')
    await expect(latest).toHaveTextContent('Reason: Supplier raised the price')

    const line = within(latest).getByText(/^Reorder point:/)
    await expect(Array.from(line.querySelectorAll('bdi')).map((value) => value.textContent)).toEqual(['20', '35'])
    const arrows = within(latest).getAllByRole('img', { name: 'changed to' })
    await expect(arrows).toHaveLength(3)
    await expect(getComputedStyle(arrows[0] as HTMLElement).rotate).toBe('none')
    await expect(latest).toHaveTextContent('Unit price: AED 12.50 AED 13.75')
    await expect(latest).toHaveTextContent('Backorders allowed: No Yes')

    await expect(within(linked).getByRole('link', { name: 'North depot' })).toHaveAttribute('href', '#warehouse-north-depot')
    await expect(system).toHaveTextContent('Price list archived')
    await expect(system).toHaveTextContent('System')
    await expect(system).not.toHaveTextContent(/\bBy\b/)
    await expect(within(firstSet).getByText('Empty').tagName).toBe('BDI')
  },
}

/** The same link, told from both records. One stored event goes through `describeEvent` twice; only `about` differs, naming the other record. Each panel links to it. */
export const LinkedFromBothSides: Story = {
  render: (args) => (
    <div className="grid w-full max-w-4xl gap-10 md:grid-cols-2">
      <HistoryPanel
        {...args}
        title="Steel bracket history"
        entries={[describeLink({ label: 'North depot', link: <a href="#warehouse-north-depot" /> })]}
      />
      <HistoryPanel
        {...args}
        title="North depot history"
        entries={[describeLink({ label: 'Steel bracket', link: <a href="#product-steel-bracket" /> })]}
      />
    </div>
  ),
  play: async ({ canvas }) => {
    const product = within(canvas.getByRole('region', { name: 'Steel bracket history' }))
    const warehouse = within(canvas.getByRole('region', { name: 'North depot history' }))
    await expect(product.getByRole('link', { name: 'North depot' })).toHaveAttribute('href', '#warehouse-north-depot')
    await expect(warehouse.getByRole('link', { name: 'Steel bracket' })).toHaveAttribute('href', '#product-steel-bracket')
    for (const side of [product, warehouse]) {
      await expect(side.getByText('Link added')).toBeInTheDocument()
      await expect(side.getByText('Reason:', { exact: false })).toHaveTextContent('Moved stock closer to the workshop')
    }
    const times = canvas.getAllByText('16/06/2026, 15:15')
    await expect(times).toHaveLength(2)
    for (const time of times) await expect(time.closest('time')).toHaveAttribute('datetime', LINK_EVENT.occurredAt)
  },
}

/** A list is told as what came and what went, never the whole list again. With only additions or only removals, the field name leads the one piece there is. The pieces are separate, so they wrap on a narrow screen. */
export const ListChanges: Story = {
  args: {
    entries: describeAll([
      {
        id: 'list-event-4',
        action: 'product.updated',
        occurredAt: '2026-06-18T05:42:00.000Z',
        actorName: NADIA,
        changes: { tags: { before: ['Heavy', 'Stackable'], after: ['Fragile', 'Stackable'] } },
      },
      {
        id: 'list-event-3',
        action: 'product.updated',
        occurredAt: '2026-06-12T09:10:00.000Z',
        actorName: PRIYA,
        changes: { certifications: { before: ['CE'], after: ['CE', 'UKCA', 'RoHS'] } },
      },
      {
        id: 'list-event-2',
        action: 'product.updated',
        occurredAt: '2026-06-08T13:05:00.000Z',
        actorName: TOMASZ,
        changes: { warehouses: { before: ['North depot', 'Harbor annex'], after: ['North depot'] } },
      },
    ]),
  },
  play: async ({ canvas }) => {
    const items = itemsOf(canvas.getByRole('list', { name: 'History' }))
    await expect(items).toHaveLength(3)
    const [both, added, removed] = items as [HTMLElement, HTMLElement, HTMLElement]
    await expect(both).toHaveTextContent('Tags, added: Fragile. Removed: Heavy.')
    await expect(added).toHaveTextContent('Certifications, added: UKCA, RoHS.')
    await expect(added).not.toHaveTextContent('Removed')
    await expect(removed).toHaveTextContent('Warehouses, removed: Harbor annex.')
    await expect(removed).not.toHaveTextContent('Added')
    const piece = within(both).getByText(/^Removed:/)
    await expect(getComputedStyle(piece.parentElement as HTMLElement).flexWrap).toBe('wrap')
  },
}

/** An entry with no actor says "System", with no "By". A reason shows on its own line when the person was asked, and is left out when not. */
export const SystemAndReasons: Story = {
  args: {
    entries: describeAll([
      {
        id: 'system-event-3',
        action: 'stock.recounted',
        occurredAt: '2026-06-18T00:00:00.000Z',
        reason: 'Scheduled nightly recount',
        changes: { onHand: { before: 120, after: 117 } },
      },
      {
        id: 'system-event-2',
        action: 'product.updated',
        occurredAt: '2026-06-17T08:20:00.000Z',
        actorName: PRIYA,
        reason: 'Customer returned damaged stock',
        changes: { onHand: { before: 117, after: 114 } },
      },
      {
        id: 'system-event-1',
        action: 'product.updated',
        occurredAt: '2026-06-16T08:20:00.000Z',
        actorName: PRIYA,
        reason: null,
        changes: { onHand: { before: 114, after: 118 } },
      },
    ]),
  },
  play: async ({ canvas }) => {
    const [recount, returned, plain] = itemsOf(canvas.getByRole('list', { name: 'History' })) as [
      HTMLElement,
      HTMLElement,
      HTMLElement,
    ]
    await expect(recount).toHaveTextContent('Stock recounted')
    await expect(recount).toHaveTextContent('System')
    await expect(recount).not.toHaveTextContent(/\bBy\b/)
    await expect(recount).toHaveTextContent('Reason: Scheduled nightly recount')
    await expect(returned).toHaveTextContent('By Priya Nair')
    await expect(returned).toHaveTextContent('Reason: Customer returned damaged stock')
    await expect(plain).not.toHaveTextContent('Reason')
  },
}

/** A field marked `isHidden` says only that it changed, whether or not it had a value before. The value never reaches the entry, so it cannot reach the page. */
export const HiddenValues: Story = {
  args: {
    entries: describeAll([
      {
        id: 'hidden-event-2',
        action: 'warehouse.updated',
        occurredAt: '2026-06-18T05:42:00.000Z',
        actorName: TOMASZ,
        changes: { doorCode: { before: '4471', after: '9203' } },
      },
      {
        id: 'hidden-event-1',
        action: 'warehouse.updated',
        occurredAt: '2026-06-02T07:00:00.000Z',
        actorName: TOMASZ,
        changes: { doorCode: { before: null, after: '4471' }, reorderPoint: { before: 20, after: 35 } },
      },
    ]),
  },
  play: async ({ canvas, canvasElement }) => {
    const [latest, first] = itemsOf(canvas.getByRole('list', { name: 'History' })) as [HTMLElement, HTMLElement]
    await expect(latest).toHaveTextContent('Door code: Changed')
    await expect(first).toHaveTextContent('Door code: Changed')
    await expect(first).toHaveTextContent('Reorder point: 20 35')
    await expect(canvasElement).not.toHaveTextContent('4471')
    await expect(canvasElement).not.toHaveTextContent('9203')
    await expect(within(latest).queryByRole('img', { name: 'changed to' })).toBeNull()
  },
}

/** Earlier entries load on request. While a page loads the button shows a spinner, ignores presses and keeps focus. If more pages remain, focus stays on the button. When the last page arrives and the button goes away, focus moves to the first new entry, so the keyboard never falls to the page. */
export const ShowEarlier: Story = {
  render: (args) => <PagedHistory {...args} />,
  play: async ({ args, canvas, userEvent }) => {
    const list = canvas.getByRole('list', { name: 'History' })
    await expect(list.children).toHaveLength(3)
    const button = canvas.getByRole('button', { name: 'Show earlier changes' })

    await userEvent.click(button)
    await expect(button).toHaveAttribute('aria-busy', 'true')
    await expect(button).toHaveFocus()
    await userEvent.click(button)
    await expect(args.onLoadMore).toHaveBeenCalledOnce()

    await waitFor(() => expect(list.children).toHaveLength(6))
    await expect(button).not.toHaveAttribute('aria-busy')
    await expect(button).toHaveFocus()

    await userEvent.click(button)
    await waitFor(() => expect(list.children).toHaveLength(9))
    await expect(canvas.queryByRole('button', { name: 'Show earlier changes' })).toBeNull()
    await expect(list.children[6]?.firstElementChild).toHaveFocus()
    await expect(args.onLoadMore).toHaveBeenCalledTimes(2)
  },
}

/** An earlier page failed: the entries stay, the reason shows under them, and the same button becomes "Try again", so focus has nowhere to jump. */
export const LaterPageFailed: Story = {
  args: { entries: describeAll(PAGES[0] ?? []), hasMore: true, error: LOAD_ERROR },
  play: async ({ args, canvas, userEvent }) => {
    await expect(itemsOf(canvas.getByRole('list', { name: 'History' }))).toHaveLength(3)
    await expect(canvas.getByRole('alert')).toHaveTextContent(LOAD_ERROR)
    await expect(canvas.queryByRole('button', { name: 'Show earlier changes' })).toBeNull()
    const button = canvas.getByRole('button', { name: 'Try again' })
    await userEvent.click(button)
    await expect(args.onLoadMore).toHaveBeenCalledOnce()
    await expect(button).toHaveFocus()
  },
}

/** Nothing has happened to the record yet. */
export const Empty: Story = {
  args: { entries: [] },
  play: async ({ canvas }) => {
    await expect(canvas.getByText('No changes yet.')).toBeInTheDocument()
    await expect(canvas.queryByRole('list', { name: 'History' })).toBeNull()
    await expect(canvas.queryByRole('button')).toBeNull()
  },
}

/** The first page is loading: three placeholder entries, announced once as "Loading history…". */
export const Loading: Story = {
  args: { entries: [], isLoading: true },
  play: async ({ canvas }) => {
    await expect(canvas.getAllByTestId('history-skeleton')).toHaveLength(3)
    const status = canvas.getByRole('status')
    await expect(status).toHaveAttribute('aria-busy', 'true')
    await expect(status).toHaveTextContent('Loading history…')
    await expect(canvas.queryByText('No changes yet.')).toBeNull()
  },
}

/** The history could not be loaded at all: the server's message and Try again. Pressing it moves focus to the heading, because the button is replaced by the loading state and focus would otherwise fall to the page. */
export const LoadFailed: Story = {
  args: { entries: [], error: 'The history service is not answering. Check your connection and try again.' },
  play: async ({ args, canvas, userEvent }) => {
    await expect(canvas.getByRole('alert')).toHaveTextContent('The history service is not answering.')
    await expect(canvas.queryByText('No changes yet.')).toBeNull()
    await userEvent.click(canvas.getByRole('button', { name: 'Try again' }))
    await expect(args.onRetry).toHaveBeenCalledOnce()
    await expect(canvas.getByRole('heading', { name: 'History' })).toHaveFocus()
  },
}

/** Long unbroken codes, a long name and long notes wrap inside the panel and never scroll it sideways. */
export const LongValues: Story = {
  args: { entries: describeAll(LONG_EVENTS) },
  decorators: [
    (Story) => (
      <div className="w-80 max-w-full">
        <Story />
      </div>
    ),
  ],
  play: async ({ canvasElement }) => {
    const panel = canvasElement.querySelector('section') as HTMLElement
    await expect(panel.scrollWidth).toBeLessThanOrEqual(panel.clientWidth)
    await expect(panel).toHaveTextContent(LONG_CODE)
  },
}

/** The same panel in the dark theme. */
export const Dark: Story = {
  globals: { theme: 'dark' },
  play: async ({ canvas }) => {
    await expect(itemsOf(canvas.getByRole('list', { name: 'History' }))).toHaveLength(5)
    await expect(canvas.getByRole('link', { name: 'North depot' })).toBeInTheDocument()
  },
}

/** Right to left. The arrow turns to point the other way, while every value, date and amount keeps its own order. */
export const RightToLeft: Story = {
  globals: { direction: 'rtl' },
  args: {
    title: undefined,
    entries: describeAll(ARABIC_EVENTS, ARABIC_VOCABULARY),
    formatTime: (occurredAt) => GST_TIME_ARABIC.format(new Date(occurredAt)),
    labels: ARABIC_LABELS,
    hasMore: true,
  },
  play: async ({ canvas, canvasElement }) => {
    const list = canvas.getByRole('list', { name: 'السجل' })
    const [latest, tags] = itemsOf(list) as [HTMLElement, HTMLElement]
    await expect(canvasElement.ownerDocument.documentElement).toHaveAttribute('dir', 'rtl')
    await expect(latest.querySelector('time')).toHaveAttribute('datetime', '2026-06-18T05:42:00.000Z')
    await expect(latest).toHaveTextContent('بواسطة نادية رحمن')
    const [arrow] = within(latest).getAllByRole('img', { name: 'تغيّر إلى' }) as [HTMLElement]
    await expect(getComputedStyle(arrow).rotate).toBe('180deg')
    const line = within(latest).getByText(/^سعر الوحدة:/)
    await expect(Array.from(line.querySelectorAll('bdi')).map((value) => value.textContent)).toEqual([
      'AED 12.50',
      'AED 13.75',
    ])
    await expect(tags).toHaveTextContent('الوسوم، تمت إضافة: كبير. تمت إزالة: ثقيل.')
    await expect(canvas.getByRole('button', { name: 'عرض التغييرات الأقدم' })).toBeInTheDocument()
  },
}
