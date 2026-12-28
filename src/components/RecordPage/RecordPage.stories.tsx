import type { Decorator, Meta, StoryObj } from '@storybook/react-vite'
import { Archive, Copy, Download, Info, PackagePlus, Pencil } from 'lucide-react'
import type { CSSProperties } from 'react'
import { expect, fn, waitFor, within } from 'storybook/test'

import { AppTopBar } from '@/components/AppTopBar/AppTopBar'
import type { RowAction } from '@/components/RowActions/rowActionTypes'
import { SectionHeading } from '@/components/SectionHeading/SectionHeading'
import { StatusChip } from '@/components/StatusChip/StatusChip'
import { ConnectedRecordsDemo } from '@/storyKit/connectedRecords'
import { portal, waitForPopoverToClose } from '@/storyKit/portal'
import { withStockLinks } from '@/storyKit/stockLinks'
import { withLargeText } from '@/storyKit/withLargeText'
import { withQueryClient } from '@/storyKit/withQueryClient'

import { RecordFacts } from './RecordFacts'
import { RecordPage } from './RecordPage'

const FACTS = [
  { label: 'Category', value: 'Fasteners' },
  { label: 'Unit', value: 'Piece' },
  { label: 'Reorder point', value: '120' },
  { label: 'Supplier', value: 'Northwind Supply' },
  { label: 'Barcode' },
]

const PRIMARY: RowAction = { id: 'receive', label: 'Receive stock', icon: PackagePlus, onSelect: fn() }

const ACTIONS: RowAction[] = [
  { id: 'edit', label: 'Edit', icon: Pencil, onSelect: fn() },
  { id: 'duplicate', label: 'Duplicate', icon: Copy, onSelect: fn() },
  { id: 'export', label: 'Export', icon: Download, onSelect: fn() },
  { id: 'archive', label: 'Archive', icon: Archive, tone: 'danger', startsGroup: true, onSelect: fn() },
]

const PAGE_TITLE = 'Steel bracket'
const ACTIONS_GROUP = 'Actions for Steel bracket'
const MORE = 'More actions'
const SCROLLED_PX = 400
const BAR_HEIGHT_PX = 56
const ASIDE_GAP_PX = 16
const APP_BAR_PX = 56
const JUST_PAST_PX = 8

function PlaceholderSection({ title, level = 2, rows }: { title: string; level?: 2 | 3; rows: number }) {
  return (
    <section aria-label={title} className="grid gap-3">
      <SectionHeading title={title} level={level} count={rows} />
      <ul className="grid gap-2">
        {Array.from({ length: rows }, (_, index) => (
          <li key={index} className="flex h-16 items-center rounded-lg border px-4 text-muted-foreground">
            {title} row {index + 1}
          </li>
        ))}
      </ul>
    </section>
  )
}

const sections = (level: 2 | 3 = 2) => (
  <>
    <PlaceholderSection title="Warehouses" level={level} rows={10} />
    <PlaceholderSection title="Purchase orders" level={level} rows={10} />
  </>
)

const history = (level: 2 | 3 = 2) => <PlaceholderSection title="History" level={level} rows={3} />

const atWidth =
  (className: string): Decorator =>
  (Story) => (
    <div className={className}>
      <Story />
    </div>
  )

const slot = (canvasElement: HTMLElement, name: string) => {
  const element = canvasElement.querySelector<HTMLElement>(`[data-slot="${name}"]`)
  if (element == null) throw new Error(`No [data-slot="${name}"] in the story`)
  return element
}

const box = (element: Element) => element.getBoundingClientRect()

const contentWidth = (element: HTMLElement) => {
  const { paddingInlineStart, paddingInlineEnd } = getComputedStyle(element)
  return box(element).width - Number.parseFloat(paddingInlineStart) - Number.parseFloat(paddingInlineEnd)
}

const scrollPageTo = (canvasElement: HTMLElement, top: number) =>
  canvasElement.ownerDocument.defaultView?.scrollTo({ top, behavior: 'instant' })

const actionNames = (canvas: ReturnType<typeof within>) =>
  within(canvas.getByRole('group', { name: ACTIONS_GROUP }))
    .getAllByRole('button')
    .map((button) => button.getAttribute('aria-label') ?? button.textContent)

const expectNoHorizontalOverflow = async (element: HTMLElement) => {
  await expect(element.scrollWidth).toBeLessThanOrEqual(element.clientWidth)
}

const meta = {
  title: 'Components/RecordPage',
  component: RecordPage,
  parameters: {
    layout: 'fullscreen',
    docs: {
      description: {
        component: [
          'The page for one record. Everything about it, and everything you do to it, in fixed places: the name and code at the top, a bar that stays in view with the status and the actions, the lists in a wide column, the facts beside them, and the history underneath.',
          'The bar holds the status, then the actions at the inline end with the one filled button last. Once the full title has scrolled away, the bar shows the name too. As many actions as fit stay beside the filled one and the rest go into the More menu; on a phone-width page they all do. Leave an action out and its button disappears, which is how permissions work.',
          'From 48rem the facts sit in their own column that stays in view while the lists scroll, and scrolls by itself, reachable by keyboard, only when it is taller than the window. Below that, one column, facts after the lists. Nothing sticks when the window is shorter than 32rem or when printing. When the window scrolls under a fixed app bar, set `--record-bar-top` to that bar’s height. When a content area scrolls instead, set `--record-view-height` to its height.',
          '**State.** None to keep: the caller owns every record, action and section. The page owns only what it measures: its own width, whether the title is in view, and whether the facts column scrolls.',
          '**Optimization.** The layout follows the page’s own width, not the window’s, so a page in a narrow pane or at large text adapts like a phone. Width is read in rem before the first paint, so the wrong layout never shows. Two observers, one for size and one for the title, are removed on unmount.',
        ].join('\n\n'),
      },
    },
  },
  tags: ['autodocs'],
  argTypes: {
    headingLevel: { control: 'inline-radio', options: [1, 2] },
    back: { control: false },
    status: { control: false },
    primary: { control: false },
    actions: { control: false },
    notice: { control: false },
    children: { control: false },
    aside: { control: false },
    footer: { control: false },
  },
  args: {
    title: PAGE_TITLE,
    detail: <span className="font-mono">P-0001</span>,
    back: <a href="#products">Products</a>,
    status: <StatusChip label="Active" tone="success" />,
    primary: PRIMARY,
    actions: ACTIONS,
    aside: <RecordFacts facts={FACTS} />,
    asideLabel: 'Product details',
    children: sections(),
    footer: history(),
  },
} satisfies Meta<typeof RecordPage>

export default meta
type Story = StoryObj<typeof meta>

/** Wide: the status is in the bar, two actions stay beside the filled button and two are in the menu, and the facts sit beside the lists with the history underneath. */
export const Default: Story = {
  play: async ({ canvas, canvasElement }) => {
    const bar = slot(canvasElement, 'record-bar')
    const main = slot(canvasElement, 'record-main')
    const aside = canvas.getByRole('complementary', { name: 'Product details' })
    const footer = slot(canvasElement, 'record-footer')

    await expect(canvas.getByRole('heading', { level: 1, name: PAGE_TITLE })).toBeVisible()
    await expect(canvas.getByRole('link', { name: 'Products' })).toBeVisible()
    await expect(within(bar).getByText('Active')).toBeVisible()
    await expect(actionNames(canvas)).toEqual(['Edit', 'Duplicate', MORE])
    await expect(within(bar).getByRole('button', { name: 'Receive stock' })).toBeVisible()
    await expect(canvas.getByRole('heading', { level: 2, name: 'Product details' })).toBeVisible()
    await expect(aside).not.toHaveAttribute('tabindex')

    await expect(box(aside).left).toBeGreaterThanOrEqual(box(main).right)
    await expect(Math.abs(box(aside).top - box(main).top)).toBeLessThan(2)
    await expect(contentWidth(footer)).toBeGreaterThanOrEqual(box(main).width + box(aside).width)
    await expect(box(footer).top).toBeGreaterThanOrEqual(box(main).bottom)
  },
}

/** A product and a warehouse, each on its own page, over one stored link. Add the link on either page and it shows on both, in the list and in the history, and each name leads to the other record. */
export const ConnectedRecords: Story = {
  decorators: [withStockLinks, withQueryClient],
  render: () => <ConnectedRecordsDemo />,
  play: async ({ canvas, canvasElement, userEvent }) => {
    const body = portal(canvasElement)
    await userEvent.click(canvas.getByRole('button', { name: 'Add warehouse' }))
    await userEvent.click(await body.findByRole('option', { name: /South yard/ }, { timeout: 3000 }))
    const added = await canvas.findByText('South yard added.')
    await waitForPopoverToClose(canvasElement)
    await expect(added).toBeVisible()
    await expect(canvas.getByText('Warehouse added')).toBeVisible()

    const warehouses = canvas.getByRole('region', { name: 'Warehouses 3' })
    await userEvent.click(within(warehouses).getByRole('link', { name: 'South yard' }))

    await expect(canvas.getByRole('heading', { level: 1, name: 'South yard' })).toBeVisible()
    await expect(canvas.getByText('Product added')).toBeVisible()
    const products = canvas.getByRole('region', { name: 'Products 1' })
    await userEvent.click(within(products).getByRole('link', { name: 'Steel bracket' }))
    await expect(canvas.getByRole('heading', { level: 1, name: 'Steel bracket' })).toBeVisible()
  },
}

/** The header scrolls away while the bar and the facts stay in view, and the bar then shows the name, faded in. Scrolling back removes it. */
export const NameInBarAfterScroll: Story = {
  play: async ({ canvas, canvasElement }) => {
    const bar = slot(canvasElement, 'record-bar')
    const heading = canvas.getByRole('heading', { level: 1, name: PAGE_TITLE })
    const aside = canvas.getByRole('complementary', { name: 'Product details' })
    const nameInBar = within(bar).getByText(PAGE_TITLE)

    await expect(nameInBar).toHaveAttribute('aria-hidden', 'true')
    await expect(nameInBar).not.toBeVisible()
    await expect(box(bar).top).toBeGreaterThan(0)

    scrollPageTo(canvasElement, SCROLLED_PX)
    await waitFor(() => expect(nameInBar).toBeVisible())
    await expect(box(heading).bottom).toBeLessThanOrEqual(0)
    await expect(Math.round(box(bar).top)).toBe(0)
    await expect(Math.round(box(aside).top)).toBe(BAR_HEIGHT_PX + ASIDE_GAP_PX)
    await expect(canvas.getAllByText(PAGE_TITLE)).toHaveLength(2)
    await expect(canvas.getAllByRole('heading', { name: PAGE_TITLE })).toHaveLength(1)

    scrollPageTo(canvasElement, 0)
    await waitFor(() => expect(nameInBar).not.toBeVisible())
  },
}

/** Whatever takes focus is scrolled clear of the sticky bar, so moving backwards with Shift+Tab never hides the focused link. */
export const FocusClearOfBar: Story = {
  args: {
    children: (
      <ul className="grid gap-2">
        {Array.from({ length: 30 }, (_, index) => (
          <li key={index} className="flex h-12 items-center">
            <a href={`#order-${index + 1}`}>Order {index + 1}</a>
          </li>
        ))}
      </ul>
    ),
  },
  play: async ({ canvas, canvasElement, userEvent }) => {
    const bar = slot(canvasElement, 'record-bar')
    canvas.getByRole('link', { name: 'Order 20' }).focus({ preventScroll: true })
    const previous = canvas.getByRole('link', { name: 'Order 19' })
    scrollPageTo(canvasElement, window.scrollY + box(previous).top - JUST_PAST_PX)
    await expect(box(previous).top).toBeLessThan(box(bar).bottom)
    await userEvent.tab({ shift: true })
    await expect(previous).toHaveFocus()
    await waitFor(() => expect(box(previous).top).toBeGreaterThanOrEqual(box(bar).bottom))
  },
}

const TALL_FACTS = Array.from({ length: 24 }, (_, index) => ({ label: `Attribute ${index + 1}`, value: `Value ${index + 1}` }))

/** Facts taller than the window scroll by themselves under the bar. Only then can the column take focus, so a keyboard can scroll it. */
export const TallFacts: Story = {
  args: { aside: <RecordFacts facts={TALL_FACTS} /> },
  play: async ({ canvas, canvasElement, userEvent }) => {
    const aside = canvas.getByRole('complementary', { name: 'Product details' })
    await waitFor(() => expect(aside).toHaveAttribute('tabindex', '0'))
    await expect(aside.scrollHeight).toBeGreaterThan(aside.clientHeight)
    await expect(getComputedStyle(aside).overflowY).toBe('auto')

    scrollPageTo(canvasElement, SCROLLED_PX)
    await expect(Math.round(box(aside).top)).toBe(BAR_HEIGHT_PX + ASIDE_GAP_PX)
    canvas.getByRole('button', { name: 'Receive stock' }).focus()
    await userEvent.tab()
    await expect(aside).toHaveFocus()
    scrollPageTo(canvasElement, 0)
  },
}

/** A phone-width page. The status moves under the bar, every action but the filled one is in the menu, and the facts follow the lists. Nothing overflows sideways. */
export const Narrow: Story = {
  decorators: [atWidth('w-80')],
  args: { detail: <span className="font-mono">P0001GALVANISEDSTEELBRACKET40MMREVCNORTHWINDSUPPLY</span> },
  play: async ({ canvas, canvasElement }) => {
    const bar = slot(canvasElement, 'record-bar')
    const main = slot(canvasElement, 'record-main')
    const aside = canvas.getByRole('complementary', { name: 'Product details' })
    const status = canvas.getByText('Active')

    await expect(within(bar).queryByText('Active')).toBeNull()
    await expect(box(status).top).toBeGreaterThanOrEqual(box(bar).bottom)
    await expect(box(status).bottom).toBeLessThanOrEqual(box(main).top)
    await expect(actionNames(canvas)).toEqual([MORE])
    await expect(within(bar).getByRole('button', { name: 'Receive stock' })).toBeVisible()
    await expect(box(aside).top).toBeGreaterThanOrEqual(box(main).bottom)
    await expect(Math.round(box(aside).width)).toBe(Math.round(box(main).width))
    await expectNoHorizontalOverflow(canvasElement.firstElementChild as HTMLElement)
    await expectNoHorizontalOverflow(canvasElement.ownerDocument.documentElement)
  },
}

/** Between the two: one action stays beside the filled button, the status is in the bar, and the facts are still a column of their own. */
export const Medium: Story = {
  decorators: [atWidth('w-[56rem] max-w-full')],
  play: async ({ canvas, canvasElement }) => {
    const bar = slot(canvasElement, 'record-bar')
    const main = slot(canvasElement, 'record-main')
    const aside = canvas.getByRole('complementary', { name: 'Product details' })

    await expect(within(bar).getByText('Active')).toBeVisible()
    await expect(actionNames(canvas)).toEqual(['Edit', MORE])
    await expect(box(aside).left).toBeGreaterThanOrEqual(box(main).right)
  },
}

/** Large text makes the same pixels fewer rems, so the page takes the phone layout. */
export const LargeText: Story = {
  decorators: [atWidth('w-[640px]'), withLargeText],
  play: async ({ canvas, canvasElement }) => {
    const bar = slot(canvasElement, 'record-bar')
    await waitFor(() => expect(within(bar).queryByText('Active')).toBeNull())
    await expect(actionNames(canvas)).toEqual([MORE])
    await expectNoHorizontalOverflow(canvasElement.firstElementChild as HTMLElement)
  },
}

/** No facts: the lists take the whole width. */
export const WithoutFacts: Story = {
  args: { aside: undefined, asideLabel: undefined },
  play: async ({ canvas, canvasElement }) => {
    const main = slot(canvasElement, 'record-main')
    const footer = slot(canvasElement, 'record-footer')
    await expect(canvas.queryByRole('complementary')).toBeNull()
    await expect(Math.round(box(main).width)).toBe(Math.round(contentWidth(footer)))
  },
}

/** A banner under the bar, before the lists. */
export const WithNotice: Story = {
  args: {
    status: <StatusChip label="Archived" tone="neutral" />,
    notice: (
      <div role="note" className="flex items-center gap-3 rounded-lg bg-warning px-4 py-3 text-warning-foreground">
        <Info aria-hidden className="size-4 shrink-0" />
        This product is archived. It cannot be received into stock.
      </div>
    ),
    primary: { ...PRIMARY, disabledReason: 'Archived products cannot be received.' },
  },
  play: async ({ canvas, canvasElement }) => {
    const note = canvas.getByRole('note')
    await expect(note).toBeVisible()
    await expect(box(note).top).toBeGreaterThanOrEqual(box(slot(canvasElement, 'record-bar')).bottom)
    await expect(box(note).bottom).toBeLessThanOrEqual(box(slot(canvasElement, 'record-main')).top)
  },
}

/** Someone who may only look: no filled button and no actions, so the bar holds the status and, after scrolling, the name. */
export const ReadOnly: Story = {
  args: { primary: undefined, actions: [] },
  play: async ({ canvas, canvasElement }) => {
    const bar = slot(canvasElement, 'record-bar')
    await expect(within(bar).queryByRole('button')).toBeNull()
    await expect(canvas.queryByRole('group', { name: ACTIONS_GROUP })).toBeNull()
    await expect(within(bar).getByText('Active')).toBeVisible()
  },
}

/** The filled button explains why it cannot be pressed. It stays focusable, and pressing it opens the reason for touch screens. */
export const PrimaryUnavailable: Story = {
  args: { primary: { ...PRIMARY, onSelect: fn(), disabledReason: 'Archived products cannot be received.' } },
  play: async ({ canvas, canvasElement, userEvent }) => {
    const primary = canvas.getByRole('button', { name: 'Receive stock' })
    await expect(primary).toHaveAttribute('aria-disabled', 'true')
    await userEvent.click(primary)
    await expect(await portal(canvasElement).findByRole('tooltip')).toHaveTextContent('Archived products cannot be received.')
    await expect(primary).toHaveFocus()
    await userEvent.keyboard('{Escape}')
    await waitFor(() => expect(portal(canvasElement).queryByRole('tooltip')).toBeNull())
  },
}

/** The filled button while its action runs: a spinner, and presses are ignored. */
export const PrimaryPending: Story = {
  args: { primary: { ...PRIMARY, onSelect: fn(), isPending: true } },
  play: async ({ args, canvas, userEvent }) => {
    const primary = canvas.getByRole('button', { name: 'Receive stock' })
    await expect(primary).toHaveAttribute('aria-busy', 'true')
    await userEvent.click(primary)
    await expect(args.primary?.onSelect).not.toHaveBeenCalled()
  },
}

/** The filled button can navigate instead, with an empty link element. */
export const PrimaryLink: Story = {
  args: { primary: { ...PRIMARY, onSelect: undefined, link: <a href="#receive" /> } },
  play: async ({ canvas }) => {
    await expect(canvas.getByRole('link', { name: 'Receive stock' })).toHaveAttribute('href', '#receive')
  },
}

/** A long name wraps in the header and is cut short in the bar. Nothing overflows. */
export const LongTitle: Story = {
  decorators: [atWidth('w-[30rem] max-w-full')],
  args: {
    title: 'Galvanised steel mounting bracket with reinforced corners and pre-drilled fixing holes, 40 mm',
  },
  play: async ({ canvas, canvasElement }) => {
    const title = 'Galvanised steel mounting bracket with reinforced corners and pre-drilled fixing holes, 40 mm'
    const heading = canvas.getByRole('heading', { level: 1, name: title })
    await expect(box(heading).height).toBeGreaterThan(48)

    const nameInBar = within(slot(canvasElement, 'record-bar')).getByText(title)
    scrollPageTo(canvasElement, SCROLLED_PX)
    await waitFor(() => expect(nameInBar).toBeVisible())
    await expect(nameInBar.scrollWidth).toBeGreaterThan(nameInBar.clientWidth)
    await expectNoHorizontalOverflow(canvasElement.firstElementChild as HTMLElement)
    scrollPageTo(canvasElement, 0)
    await waitFor(() => expect(nameInBar).not.toBeVisible())
  },
}

/** Under an app bar that holds the page's `h1`: the page title is an `h2`, and `--record-bar-top` keeps the bar and the facts below the app bar. */
export const UnderAnAppBar: Story = {
  decorators: [
    (Story) => (
      <div style={{ '--record-bar-top': '3.5rem' } as CSSProperties}>
        <div data-slot="app-bar" className="sticky top-0 z-20">
          <AppTopBar title="Products" />
        </div>
        <Story />
      </div>
    ),
  ],
  args: { headingLevel: 2, children: sections(3), footer: history(3), asideLabel: 'Product details' },
  play: async ({ canvas, canvasElement }) => {
    const bar = slot(canvasElement, 'record-bar')
    const aside = canvas.getByRole('complementary', { name: 'Product details' })
    const nameInBar = within(bar).getByText(PAGE_TITLE)

    await expect(canvas.getByRole('heading', { level: 1, name: 'Products' })).toBeVisible()
    await expect(canvas.getByRole('heading', { level: 2, name: PAGE_TITLE })).toBeVisible()
    await expect(canvas.getByRole('heading', { level: 3, name: 'Product details' })).toBeVisible()

    scrollPageTo(canvasElement, SCROLLED_PX)
    await waitFor(() => expect(nameInBar).toBeVisible())
    await expect(Math.round(box(bar).top)).toBe(APP_BAR_PX)
    await expect(Math.round(box(aside).top)).toBe(APP_BAR_PX + BAR_HEIGHT_PX + ASIDE_GAP_PX)
    scrollPageTo(canvasElement, 0)
    await waitFor(() => expect(nameInBar).not.toBeVisible())
  },
}

/** In an app shell the content area scrolls, not the window. Nothing needs setting for the bar; `--record-view-height` keeps a long facts column inside the area. */
export const InAScrollingShell: Story = {
  decorators: [
    (Story) => (
      <div className="flex h-160 flex-col" style={{ '--record-view-height': '36.5rem' } as CSSProperties}>
        <AppTopBar title="Products" />
        <main data-slot="shell-main" tabIndex={0} aria-label="Product" className="min-h-0 flex-1 overflow-y-auto">
          <Story />
        </main>
      </div>
    ),
  ],
  args: { headingLevel: 2, children: sections(3), footer: history(3) },
  play: async ({ canvas, canvasElement }) => {
    const main = slot(canvasElement, 'shell-main')
    const bar = slot(canvasElement, 'record-bar')
    const nameInBar = within(bar).getByText(PAGE_TITLE)
    await expect(nameInBar).not.toBeVisible()

    const heading = canvas.getByRole('heading', { level: 2, name: PAGE_TITLE })
    main.scrollTo({ top: box(heading).bottom - box(main).top + JUST_PAST_PX, behavior: 'instant' })
    await waitFor(() => expect(nameInBar).toBeVisible())

    main.scrollTo({ top: SCROLLED_PX, behavior: 'instant' })
    await expect(Math.round(box(bar).top)).toBe(Math.round(box(main).top))
    main.scrollTo({ top: 0, behavior: 'instant' })
    await waitFor(() => expect(nameInBar).not.toBeVisible())
  },
}

/** The dark theme. */
export const Dark: Story = {
  globals: { theme: 'dark' },
  play: async ({ canvas }) => {
    await expect(canvas.getByRole('button', { name: 'Receive stock' })).toBeVisible()
  },
}

/** Mirrored for right-to-left layouts: the actions end at the left and the facts column is on the left. */
export const RightToLeft: Story = {
  globals: { direction: 'rtl' },
  play: async ({ canvas, canvasElement }) => {
    const bar = slot(canvasElement, 'record-bar')
    const main = slot(canvasElement, 'record-main')
    const aside = canvas.getByRole('complementary', { name: 'Product details' })
    await expect(box(within(bar).getByRole('button', { name: 'Receive stock' })).left).toBeLessThan(box(within(bar).getByText('Active')).left)
    await expect(box(aside).right).toBeLessThanOrEqual(box(main).left)
  },
}
