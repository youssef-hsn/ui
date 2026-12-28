import type { Meta, StoryObj } from '@storybook/react-vite'
import { useQueryClient } from '@tanstack/react-query'
import { Building2, Package, Warehouse } from 'lucide-react'
import { startTransition, useEffect, useRef, useState } from 'react'
import { expect, fireEvent, fn, mocked, waitFor, within } from 'storybook/test'

import { Button } from '@/components/ui/button'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { createFakeSource } from '@/storyKit/fakeSource'
import { customerToOption } from '@/storyKit/orderEntry'
import { makeCustomers } from '@/storyKit/orderEntryData'
import { portal, waitForMenuToClose } from '@/storyKit/portal'
import { makeSearchRecords } from '@/storyKit/searchRecords'
import {
  createTeammateSource,
  initialsOf,
  makeTeammates,
  type Teammate,
  type TeammateSourceConfig,
} from '@/storyKit/teammates'
import { withLargeText } from '@/storyKit/withLargeText'
import { withQueryClient } from '@/storyKit/withQueryClient'

import { QuickOpen, type QuickOpenProps } from './QuickOpen'

type StoryArgs = QuickOpenProps<Teammate> & TeammateSourceConfig

type PlayContext = {
  canvas: { getByRole: (role: string, options: { name: string }) => HTMLElement }
  canvasElement: HTMLElement
  userEvent: { click: (element: Element) => Promise<void> }
}

function MessageSomeone({ onFetch, latencyMs, failWith, teammates, ...props }: StoryArgs) {
  const [isOpen, setIsOpen] = useState(false)
  const [source] = useState(() => createTeammateSource({ onFetch, latencyMs, failWith, teammates }))
  return (
    <>
      <Button onClick={() => setIsOpen(true)}>Message someone</Button>
      <QuickOpen {...props} open={isOpen} onClose={() => setIsOpen(false)} source={source} />
    </>
  )
}

const teammateSource = createTeammateSource()
const fetchTeammates = teammateSource.fetchPage
const failAfterFirst = fn<NonNullable<StoryArgs['failWith']>>()

const CUSTOMERS = makeCustomers(48)
const customerSource = createFakeSource({
  key: ['customers'],
  items: () => CUSTOMERS,
  toOption: customerToOption,
  searchText: (customer) => `${customer.name} ${customer.code}`,
})

const SEARCH_RECORDS = makeSearchRecords()
const SERVER_PAGE_SIZE = 20
const everythingSource = createFakeSource({
  key: ['everything'],
  items: () => SEARCH_RECORDS,
  toOption: (record) => ({ value: record.id, label: record.name }),
  searchText: (record) => record.name,
})

const KINDS = {
  customer: { label: 'Customer', Icon: Building2 },
  product: { label: 'Product', Icon: Package },
  warehouse: { label: 'Warehouse', Icon: Warehouse },
}

const ARABIC_CHAT_ACTIONS = { none: 'بدء محادثة', open: 'فتح المحادثة', archived: 'إعادة فتح المحادثة' }
const mixedScriptSource = createTeammateSource({
  teammates: [
    { id: 'teammate-1', name: 'نادية رحمن', chat: 'open' },
    { id: 'teammate-2', name: 'Tomasz Nowak', chat: 'none' },
    { id: 'teammate-3', name: 'سلمى حداد', chat: 'archived' },
    { id: 'teammate-4', name: 'Priya Nair', chat: 'open' },
    { id: 'teammate-5', name: 'كريم نصار', chat: 'none' },
  ],
})

const REFUSAL = 'Tomasz Nowak is on leave until 04/01/2027 and cannot get new messages.'

const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms))

const atLaterTime = async (ms: number, act: () => Promise<void>) => {
  const { now } = Date
  Date.now = () => now() + ms
  try {
    await act()
  } finally {
    Date.now = now
  }
}

function Conversation({ teammate }: { teammate: Teammate }) {
  const headingRef = useRef<HTMLHeadingElement>(null)
  useEffect(() => headingRef.current?.focus(), [teammate])
  return (
    <h2 ref={headingRef} tabIndex={-1} className="rounded-md font-semibold text-lg outline-none focus:ring-[3px] focus:ring-ring/50">
      {teammate.name}
    </h2>
  )
}

const openSearch = async ({ canvas, canvasElement, userEvent }: PlayContext) => {
  await userEvent.click(canvas.getByRole('button', { name: 'Message someone' }))
  return portal(canvasElement).findByRole('combobox', { name: 'Search teammates' })
}

const textBox = (element: HTMLElement) => {
  const range = element.ownerDocument.createRange()
  range.selectNode(element.lastChild as ChildNode)
  return range.getBoundingClientRect()
}

const expectOpened = async (onSelect: StoryArgs['onSelect'], teammate: Teammate) => {
  await expect(onSelect).toHaveBeenCalledOnce()
  await expect(onSelect).toHaveBeenCalledWith(teammate)
}

const expectClosed = async (canvasElement: HTMLElement) => {
  await waitFor(() => expect(portal(canvasElement).queryByRole('dialog')).toBeNull())
}

const meta = {
  title: 'Components/QuickOpen',
  component: QuickOpen,
  decorators: [withQueryClient],
  parameters: {
    layout: 'centered',
    docs: {
      description: {
        component: [
          'One dialog that finds a record by name and opens it: a teammate to message, a customer, a project, a document. Type a few letters and press Enter, or press a row. Five records are listed before anything is typed.',
          'When records differ in what opening them does, each row says it: Start chat, Open chat, Reopen chat. Nobody has to check first whether something already exists.',
          '**State.** The dialog owns the search text, the highlighted row, and the choice that is going through, and every opening starts fresh. The caller owns `open`, the `source`, and what `onSelect` does. TanStack Query owns the results, so invalidating the source’s `queryKey` refreshes the rows. See Patterns/Quick open for what the server has to provide.',
          '**Optimization.** A 200 ms debounce turns a burst of typing into one request, and `signal` aborts superseded ones. Earlier rows stay in place while new ones load, but cannot be chosen. Rows from the last opening show at once and refresh in the background.',
        ].join('\n\n'),
      },
    },
  },
  tags: ['autodocs'],
  argTypes: { open: { control: false }, source: { control: false } },
  render: (args) => <MessageSomeone {...args} />,
  args: {
    open: false,
    onClose: fn(),
    onSelect: fn(),
    title: 'Message a teammate',
    placeholder: 'Search teammates',
    source: teammateSource,
    onFetch: fn(),
  },
} satisfies Meta<StoryArgs>

export default meta
type Story = StoryObj<typeof meta>

/** One button opens it with the cursor already in the search. Five records are listed before anything is typed, and each row names what pressing it does. */
export const Default: Story = {
  render: ({ onSelect }) => {
    const [isOpen, setIsOpen] = useState(false)
    return (
      <>
        <Button onClick={() => setIsOpen(true)}>Message someone</Button>
        <QuickOpen
          open={isOpen}
          onClose={() => setIsOpen(false)}
          title="Message a teammate"
          placeholder="Search teammates"
          source={{
            queryKey: ['teammates'],
            fetchPage: fetchTeammates,
            toItem: ({ id, name, chat }) => ({
              id,
              label: name,
              description: chat === 'archived' ? 'You archived your earlier chat' : undefined,
              icon: initialsOf(name),
              actionLabel: { none: 'Start chat', open: 'Open chat', archived: 'Reopen chat' }[chat],
            }),
          }}
          onSelect={onSelect}
        />
      </>
    )
  },
  play: async (context) => {
    const body = portal(context.canvasElement)
    await expect(await openSearch(context)).toHaveFocus()
    await expect(body.getByRole('dialog', { name: 'Message a teammate' })).toBeInTheDocument()
    await expect(await body.findAllByRole('option')).toHaveLength(5)
    await expect(body.getByRole('option', { name: 'Nadia Rahman Open chat' })).toBeInTheDocument()
    await expect(body.getByRole('option', { name: 'Tomasz Nowak Start chat' })).toBeInTheDocument()
    await expect(
      body.getByRole('option', { name: 'Priya Nair You archived your earlier chat Reopen chat' }),
    ).toBeInTheDocument()
  },
}

/** Records that all open the same way need no verb. This reuses the source behind a customer combobox and only adds how a row looks. */
export const CustomersWithoutVerbs: Story = {
  render: ({ onSelect }) => {
    const [isOpen, setIsOpen] = useState(false)
    return (
      <>
        <Button onClick={() => setIsOpen(true)}>Find a customer</Button>
        <QuickOpen
          open={isOpen}
          onClose={() => setIsOpen(false)}
          title="Open a customer"
          placeholder="Search customers by name or code"
          source={{
            ...customerSource,
            toItem: ({ id, name, code }) => ({ id, label: name, description: code, icon: <Building2 /> }),
          }}
          onSelect={onSelect}
        />
      </>
    )
  },
  play: async ({ canvas, canvasElement, userEvent }) => {
    const body = portal(canvasElement)
    await userEvent.click(canvas.getByRole('button', { name: 'Find a customer' }))
    const search = await body.findByRole('combobox', { name: 'Search customers by name or code' })
    await expect(await body.findByRole('option', { name: 'Northwind Traders C-0001' })).toBeInTheDocument()
    await userEvent.type(search, '0007')
    await expect(await body.findByRole('option', { name: 'Atlas Traders C-0007' })).toBeInTheDocument()
  },
}

/** One search over several kinds of record. The rows stay in one ranked list: an icon and the second line tell the kinds apart. However many matches the server returns, five are shown. */
export const SeveralKinds: Story = {
  render: ({ onSelect }) => {
    const [isOpen, setIsOpen] = useState(false)
    return (
      <>
        <Button onClick={() => setIsOpen(true)}>Go to</Button>
        <QuickOpen
          open={isOpen}
          onClose={() => setIsOpen(false)}
          title="Go to a customer, product or warehouse"
          placeholder="Search customers, products and warehouses"
          source={{
            queryKey: everythingSource.queryKey,
            fetchPage: (input) => everythingSource.fetchPage({ ...input, pageSize: SERVER_PAGE_SIZE }),
            toItem: ({ kind, id, name }) => {
              const { label, Icon } = KINDS[kind]
              return { id, label: name, description: label, icon: <Icon /> }
            },
          }}
          onSelect={onSelect}
        />
      </>
    )
  },
  play: async ({ canvas, canvasElement, userEvent }) => {
    const body = portal(canvasElement)
    await userEvent.click(canvas.getByRole('button', { name: 'Go to' }))
    const search = await body.findByRole('combobox', { name: 'Search customers, products and warehouses' })
    await expect(await body.findAllByRole('option')).toHaveLength(5)
    await userEvent.type(search, 'nor')
    await expect(await body.findByRole('option', { name: 'Northgate Warehouse' })).toBeInTheDocument()
    await expect(body.getByRole('option', { name: 'Northwind Traders Customer' })).toBeInTheDocument()
  },
}

/** Type a few letters and press Enter. The first match is always highlighted, so the common case needs no arrow keys. A burst of typing is one request. */
export const TypeThenEnter: Story = {
  play: async (context) => {
    const { args, canvasElement, userEvent } = context
    const body = portal(canvasElement)
    const search = await openSearch(context)
    await userEvent.type(search, ' mei ')
    const match = await body.findByRole('option', { name: 'Mei Tanaka Open chat' })
    await expect(body.getAllByRole('option')).toHaveLength(1)
    await expect(args.onFetch).toHaveBeenCalledTimes(2)
    await expect(args.onFetch).toHaveBeenLastCalledWith(expect.objectContaining({ searchTerm: 'mei' }))
    await expect(match).toHaveAttribute('aria-selected', 'true')
    await expect(search).toHaveAttribute('aria-activedescendant', match.id)
    await userEvent.keyboard('{Enter}')
    await expectOpened(args.onSelect, { id: 'teammate-7', name: 'Mei Tanaka', chat: 'open' })
    await expectClosed(canvasElement)
  },
}

/** The arrows move the highlight and wrap at both ends, while the cursor stays in the search. Typing puts the highlight back on the first match. */
export const ArrowKeys: Story = {
  play: async (context) => {
    const { args, canvasElement, userEvent } = context
    const body = portal(canvasElement)
    const search = await openSearch(context)
    await body.findAllByRole('option')
    const highlighted = () => body.getByRole('option', { selected: true })
    await expect(highlighted()).toHaveTextContent('Nadia Rahman')
    await userEvent.keyboard('{ArrowUp}')
    await expect(highlighted()).toHaveTextContent('Amara Okafor')
    await userEvent.keyboard('{ArrowDown}{ArrowDown}')
    await expect(highlighted()).toHaveTextContent('Tomasz Nowak')
    await expect(search).toHaveAttribute('aria-activedescendant', highlighted().id)
    await expect(search).toHaveFocus()
    await userEvent.type(search, 'n')
    await body.findByRole('option', { name: 'Jonas Lindqvist Start chat' })
    await expect(highlighted()).toHaveTextContent('Nadia Rahman')
    await userEvent.keyboard('{ArrowDown}{Enter}')
    await expectOpened(args.onSelect, { id: 'teammate-2', name: 'Tomasz Nowak', chat: 'none' })
    await expectClosed(canvasElement)
  },
}

/** A press anywhere on a row opens it. Pointing at a row highlights it, so the pointer and the keyboard always agree on which one is next. */
export const PressARow: Story = {
  play: async (context) => {
    const { args, canvasElement, userEvent } = context
    const body = portal(canvasElement)
    await openSearch(context)
    const row = await body.findByRole('option', { name: 'Lucas Meyer Open chat' })
    await userEvent.hover(row)
    await expect(body.getByRole('option', { selected: true })).toBe(row)
    await userEvent.click(row)
    await expectOpened(args.onSelect, { id: 'teammate-4', name: 'Lucas Meyer', chat: 'open' })
    await expectClosed(canvasElement)
  },
}

/** While new results load, the old rows stay in place so nothing flickers, but they cannot be chosen. Typing a name and pressing Enter too early never opens the wrong record. */
export const IgnoresOldResults: Story = {
  args: { latencyMs: (term) => (term === '' ? 0 : 500) },
  play: async (context) => {
    const { args, canvasElement, userEvent } = context
    const body = portal(canvasElement)
    const search = await openSearch(context)
    await body.findAllByRole('option')
    await userEvent.type(search, 'mei')
    await userEvent.keyboard('{Enter}')
    await expect(args.onSelect).not.toHaveBeenCalled()
    await waitFor(() => expect(args.onFetch).toHaveBeenLastCalledWith(expect.objectContaining({ searchTerm: 'mei' })))
    await expect(body.getByRole('listbox')).toHaveAttribute('aria-busy', 'true')
    await userEvent.keyboard('{Enter}')
    await userEvent.click(body.getByRole('option', { name: 'Nadia Rahman Open chat' }))
    await expect(args.onSelect).not.toHaveBeenCalled()
    await body.findByRole('option', { name: 'Mei Tanaka Open chat' })
    await expect(body.getByRole('listbox')).not.toHaveAttribute('aria-busy')
    await userEvent.keyboard('{Enter}')
    await expectOpened(args.onSelect, { id: 'teammate-7', name: 'Mei Tanaka', chat: 'open' })
    await expectClosed(canvasElement)
  },
}

/** Enter only counts as a fresh press. It is ignored while an input method is still composing a word, and while the key that opened the dialog is held down. */
export const DeliberateEnter: Story = {
  play: async (context) => {
    const { args, canvasElement } = context
    const search = await openSearch(context)
    await portal(canvasElement).findAllByRole('option')
    await fireEvent.keyDown(search, { key: 'Enter', isComposing: true })
    await fireEvent.keyDown(search, { key: 'Enter', repeat: true })
    await expect(args.onSelect).not.toHaveBeenCalled()
    await fireEvent.keyDown(search, { key: 'Enter' })
    await expect(args.onSelect).toHaveBeenCalledOnce()
    await expectClosed(canvasElement)
  },
}

/** Return a promise from `onSelect` and the chosen row shows a spinner until it settles, then the dialog closes. Meanwhile nothing else can be chosen, and Escape does nothing, so a record never opens after someone thought they had cancelled. */
export const Opening: Story = {
  args: { onSelect: fn(() => wait(800)) },
  play: async (context) => {
    const { args, canvasElement, userEvent } = context
    const body = portal(canvasElement)
    await openSearch(context)
    const row = await body.findByRole('option', { name: 'Nadia Rahman Open chat' })
    await userEvent.keyboard('{Enter}')
    await expect(row).toHaveAttribute('aria-busy', 'true')
    await expect(body.getByRole('status')).toHaveTextContent('Opening Nadia Rahman…')
    await userEvent.keyboard('{Enter}')
    await userEvent.click(body.getByRole('option', { name: 'Tomasz Nowak Start chat' }))
    await userEvent.keyboard('{Escape}')
    await expect(args.onSelect).toHaveBeenCalledOnce()
    await expect(body.getByRole('dialog')).toBeInTheDocument()
    await expectClosed(canvasElement)
  },
}

/** A request that hangs traps nobody: after three seconds Escape and a press outside work again. If its answer comes later, a dialog that has been opened again is left alone. */
export const OpeningHangs: Story = {
  args: { onSelect: fn() },
  play: async (context) => {
    const { args, canvasElement, userEvent } = context
    let answer = () => {}
    mocked(args.onSelect).mockReturnValue(
      new Promise<void>((resolve) => {
        answer = resolve
      }),
    )
    const body = portal(canvasElement)
    await openSearch(context)
    await body.findAllByRole('option')
    await userEvent.keyboard('{Enter}')
    await userEvent.keyboard('{Escape}')
    await expect(body.getByRole('dialog')).toBeInTheDocument()
    await atLaterTime(3_000, () => userEvent.keyboard('{Escape}'))
    await expectClosed(canvasElement)
    const search = await openSearch(context)
    await userEvent.type(search, 'mei')
    answer()
    await wait(100)
    await expect(body.getByRole('dialog')).toBeInTheDocument()
    await expect(search).toHaveValue('mei')
    await expect(args.onSelect).toHaveBeenCalledOnce()
  },
}

/** When the promise rejects, the dialog stays open and the server's own message appears in that row. Nothing above it moves, so pressing again hits the same record. The message stays until the search changes or a new answer replaces it. */
export const Refused: Story = {
  args: {
    onSelect: fn(async () => {
      await wait(200)
      throw new Error(REFUSAL)
    }),
  },
  play: async (context) => {
    const { args, canvasElement, userEvent } = context
    const body = portal(canvasElement)
    const search = await openSearch(context)
    await userEvent.type(search, 'to')
    await waitFor(() => expect(body.getAllByRole('option')).toHaveLength(1))
    await userEvent.keyboard('{Enter}')
    await expect(await body.findByRole('alert')).toHaveTextContent(REFUSAL)
    await expect(search).toHaveValue('to')
    await userEvent.type(search, 'm')
    await expect(body.queryByText(REFUSAL)).toBeNull()

    await userEvent.clear(search)
    await waitFor(() => expect(body.getAllByRole('option')).toHaveLength(5))
    await waitFor(() => expect(body.getByRole('listbox')).not.toHaveAttribute('aria-busy'))
    const row = body.getByRole('option', { name: 'Tomasz Nowak Start chat' })
    const { top } = row.getBoundingClientRect()
    await userEvent.click(row)
    await expect(await within(row).findByText(REFUSAL)).toBeInTheDocument()
    await expect(row.getBoundingClientRect().top).toBe(top)
    await expect(search).toHaveFocus()

    await userEvent.keyboard('{Enter}')
    await expect(row).toHaveAttribute('aria-busy', 'true')
    await expect(row).toHaveTextContent(REFUSAL)
    await waitFor(() => expect(row).not.toHaveAttribute('aria-busy'))
    await expect(await body.findByRole('alert')).toHaveTextContent(REFUSAL)
    await expect(args.onSelect).toHaveBeenCalledTimes(3)
  },
}

/** Refresh the rows after a choice by invalidating the source's `queryKey`. If the refused record is gone from the new rows, its message stands above them instead. */
export const RefusedAndGone: Story = {
  render: () => {
    const [isOpen, setIsOpen] = useState(false)
    const [team] = useState(makeTeammates)
    const [source] = useState(() => createTeammateSource({ teammates: team }))
    const queryClient = useQueryClient()
    const message = async (teammate: Teammate) => {
      team.splice(team.indexOf(teammate), 1)
      void queryClient.invalidateQueries({ queryKey: source.queryKey })
      throw new Error(`${teammate.name} has left the team.`)
    }
    return (
      <>
        <Button onClick={() => setIsOpen(true)}>Message someone</Button>
        <QuickOpen
          open={isOpen}
          onClose={() => setIsOpen(false)}
          title="Message a teammate"
          placeholder="Search teammates"
          source={source}
          onSelect={message}
        />
      </>
    )
  },
  play: async (context) => {
    const body = portal(context.canvasElement)
    await openSearch(context)
    await context.userEvent.click(await body.findByRole('option', { name: 'Tomasz Nowak Start chat' }))
    await expect(await body.findByRole('alert')).toHaveTextContent('Tomasz Nowak has left the team.')
    await waitFor(() => expect(body.queryByRole('option', { name: /Tomasz Nowak/ })).toBeNull())
    const message = body.getByText('Tomasz Nowak has left the team.')
    await expect(message.offsetHeight).toBeGreaterThan(16)
    await expect(message.getBoundingClientRect().bottom).toBeLessThanOrEqual(
      body.getByRole('listbox').getBoundingClientRect().top,
    )
  },
}

/** Escape, a press outside, or the close button that touch screens show closes it and puts focus back where it was. The next time it opens, the search is empty again. */
export const Dismissed: Story = {
  play: async (context) => {
    const { canvas, canvasElement, userEvent } = context
    const opener = canvas.getByRole('button', { name: 'Message someone' })
    await userEvent.type(await openSearch(context), 'mei')
    await userEvent.keyboard('{Escape}')
    await expectClosed(canvasElement)
    await waitFor(() => expect(opener).toHaveFocus())
    await expect(await openSearch(context)).toHaveValue('')
    const scrim = canvasElement.ownerDocument.querySelector('[data-slot="dialog-overlay"]')
    await userEvent.click(scrim as Element)
    await expectClosed(canvasElement)
    await waitFor(() => expect(opener).toHaveFocus())
    await openSearch(context)
    await userEvent.click(portal(canvasElement).getByRole('button', { name: 'Close' }))
    await expectClosed(canvasElement)
    await waitFor(() => expect(opener).toHaveFocus())
  },
}

/** It can open from a menu item too. The item is gone by the time the dialog closes, so focus goes back to the menu's button. */
export const OpenedFromAMenu: Story = {
  render: ({ onSelect }) => {
    const [isOpen, setIsOpen] = useState(false)
    return (
      <>
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button>New</Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent>
            <DropdownMenuItem onSelect={() => setIsOpen(true)}>Message</DropdownMenuItem>
            <DropdownMenuItem>Task</DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
        <QuickOpen
          open={isOpen}
          onClose={() => setIsOpen(false)}
          title="Message a teammate"
          placeholder="Search teammates"
          source={teammateSource}
          onSelect={onSelect}
        />
      </>
    )
  },
  play: async ({ canvas, canvasElement, userEvent }) => {
    const body = portal(canvasElement)
    await userEvent.click(canvas.getByRole('button', { name: 'New' }))
    await userEvent.click(await body.findByRole('menuitem', { name: 'Message' }))
    const search = await body.findByRole('combobox', { name: 'Search teammates' })
    await waitForMenuToClose(canvasElement)
    await expect(search).toHaveFocus()
    await userEvent.keyboard('{Escape}')
    await expectClosed(canvasElement)
    await waitFor(() => expect(canvas.getByRole('button', { name: 'New' })).toHaveFocus())
  },
}

/** When what opened takes focus itself, such as the heading of a new page, it keeps it, even if a router shows that page a moment after the dialog has gone. Otherwise focus returns to the button. */
export const DestinationTakesFocus: Story = {
  render: () => {
    const [isOpen, setIsOpen] = useState(false)
    const [teammate, setTeammate] = useState<Teammate>()
    return (
      <div className="grid justify-items-center gap-4">
        <Button onClick={() => setIsOpen(true)}>Message someone</Button>
        {teammate != null && <Conversation teammate={teammate} />}
        <QuickOpen
          open={isOpen}
          onClose={() => setIsOpen(false)}
          title="Message a teammate"
          placeholder="Search teammates"
          source={teammateSource}
          onSelect={(chosen) => startTransition(() => setTeammate(chosen))}
        />
      </div>
    )
  },
  play: async (context) => {
    const { canvas, canvasElement, userEvent } = context
    await openSearch(context)
    await portal(canvasElement).findAllByRole('option')
    await userEvent.keyboard('{Enter}')
    await expectClosed(canvasElement)
    await wait(100)
    await expect(canvas.getByRole('heading', { name: 'Nadia Rahman' })).toHaveFocus()
  },
}

/** The first load shows five placeholder rows. Later searches keep the current rows and only add a spinner in the search box. */
export const Loading: Story = {
  args: { latencyMs: 60_000 },
  play: async (context) => {
    const { args, canvasElement, userEvent } = context
    const body = portal(canvasElement)
    const search = await openSearch(context)
    await expect(body.getAllByTestId('quick-open-skeleton')).toHaveLength(5)
    await expect(body.getByRole('status')).toHaveTextContent('Loading…')
    await expect(search).toHaveAttribute('aria-expanded', 'false')
    await userEvent.keyboard('{Enter}')
    await expect(args.onSelect).not.toHaveBeenCalled()
  },
}

/** When nothing matches, the message repeats what was searched for, so a typo is easy to spot. */
export const NoMatches: Story = {
  play: async (context) => {
    const { args, canvasElement, userEvent } = context
    const body = portal(canvasElement)
    const search = await openSearch(context)
    await body.findAllByRole('option')
    await userEvent.type(search, 'nadja')
    await waitFor(() => expect(body.getByRole('status')).toHaveTextContent('No results for “nadja”'))
    await expect(body.queryByRole('listbox')).toBeNull()
    await userEvent.keyboard('{Enter}')
    await expect(args.onSelect).not.toHaveBeenCalled()
    await expect(body.getByRole('dialog')).toBeInTheDocument()
  },
}

/** A failed search shows the server's own message and a way to try again. Retrying puts the cursor back in the search, so typing can go on. */
export const SearchFailed: Story = {
  args: { failWith: () => 'The team directory is being updated. Try again in a minute.' },
  play: async (context) => {
    const { args, canvasElement, userEvent } = context
    const body = portal(canvasElement)
    const search = await openSearch(context)
    await expect(await body.findByRole('alert')).toHaveTextContent(
      'The team directory is being updated. Try again in a minute.',
    )
    await userEvent.tab()
    await expect(body.getByRole('button', { name: 'Try again' })).toHaveFocus()
    await expect(args.onFetch).toHaveBeenCalledTimes(1)
    await userEvent.keyboard('{Enter}')
    await expect(search).toHaveFocus()
    await waitFor(() => expect(args.onFetch).toHaveBeenCalledTimes(2))
    await expect(await body.findByRole('alert')).toBeInTheDocument()
  },
}

/** Opening it again shows the last rows at once and refreshes them in the background. If only that refresh fails, the rows stay usable, because choosing one still asks the server. */
export const RefreshFails: Story = {
  args: { failWith: failAfterFirst },
  play: async (context) => {
    const { args, canvasElement, userEvent } = context
    failAfterFirst.mockReturnValueOnce(undefined).mockReturnValue('The team directory is being updated.')
    const body = portal(canvasElement)
    await openSearch(context)
    await body.findAllByRole('option')
    await userEvent.keyboard('{Escape}')
    await expectClosed(canvasElement)
    await openSearch(context)
    await expect(body.getAllByRole('option')).toHaveLength(5)
    await waitFor(() => expect(failAfterFirst).toHaveBeenCalledTimes(2))
    await wait(100)
    await expect(body.getAllByRole('option')).toHaveLength(5)
    await expect(body.queryByRole('alert')).toBeNull()
    await userEvent.keyboard('{Enter}')
    await expectOpened(args.onSelect, { id: 'teammate-1', name: 'Nadia Rahman', chat: 'open' })
  },
}

/** The dialog keeps one height while loading, with five rows, with one, and with none, so nothing moves under the pointer. */
export const SteadyHeight: Story = {
  args: { latencyMs: 400 },
  play: async (context) => {
    const { canvasElement, userEvent } = context
    const body = portal(canvasElement)
    const search = await openSearch(context)
    const dialog = body.getByRole('dialog')
    const height = dialog.offsetHeight
    await expect(height).toBeGreaterThan(300)
    await body.findAllByRole('option')
    await expect(dialog.offsetHeight).toBe(height)
    await userEvent.type(search, 'mei')
    await waitFor(() => expect(body.getAllByRole('option')).toHaveLength(1))
    await expect(dialog.offsetHeight).toBe(height)
    await userEvent.type(search, 'x')
    await waitFor(() => expect(body.queryByRole('option')).toBeNull())
    await expect(dialog.offsetHeight).toBe(height)
  },
}

/** Mirrored for right-to-left layouts, with every string translated. A name in another script stays next to its picture. */
export const RightToLeft: Story = {
  globals: { direction: 'rtl' },
  render: ({ onSelect }) => {
    const [isOpen, setIsOpen] = useState(false)
    return (
      <>
        <Button onClick={() => setIsOpen(true)}>مراسلة زميل</Button>
        <QuickOpen
          open={isOpen}
          onClose={() => setIsOpen(false)}
          title="مراسلة زميل"
          placeholder="ابحث عن زميل"
          source={{
            ...mixedScriptSource,
            toItem: ({ id, name, chat }) => ({
              id,
              label: name,
              description: chat === 'archived' ? 'المحادثة السابقة مؤرشفة' : undefined,
              icon: name.charAt(0),
              actionLabel: ARABIC_CHAT_ACTIONS[chat],
            }),
          }}
          onSelect={onSelect}
          labels={{
            results: 'النتائج',
            loading: 'جارٍ التحميل…',
            noResults: 'لا توجد نتائج',
            noResultsFor: (term) => `لا توجد نتائج لـ «${term}»`,
            opening: (name) => `جارٍ فتح ${name}…`,
            retry: 'إعادة المحاولة',
            close: 'إغلاق',
          }}
        />
      </>
    )
  },
  play: async ({ canvas, canvasElement, userEvent }) => {
    const body = portal(canvasElement)
    await userEvent.click(canvas.getByRole('button', { name: 'مراسلة زميل' }))
    const row = within(await body.findByRole('option', { name: 'Tomasz Nowak بدء محادثة' }))
    const picture = row.getByText('T').getBoundingClientRect()
    const name = textBox(row.getByText('Tomasz Nowak'))
    const verb = textBox(row.getByText('بدء محادثة'))
    await expect(picture.left - name.right).toBeGreaterThan(0)
    await expect(picture.left - name.right).toBeLessThan(20)
    await expect(verb.right).toBeLessThan(name.left)
  },
}

/** On a small phone with text at 150%, names wrap in full, verbs move under the name when there is no room beside it, and the highlighted row scrolls into view, along with the reason when it is refused. */
export const SmallScreenLargeText: Story = {
  globals: { viewport: { value: 'mobile1', isRotated: false } },
  decorators: [withLargeText],
  args: {
    onSelect: fn(async () => {
      throw new Error('Priya Nair is on leave until 04/01/2027 and cannot get new messages.')
    }),
    teammates: [
      { id: 'teammate-1', name: 'Maximiliana Vandenberghe-Fitzgerald', chat: 'archived' },
      { id: 'teammate-2', name: 'Nadia Rahman', chat: 'open' },
      { id: 'teammate-3', name: 'Oluwaseun Adebayo-Williams', chat: 'none' },
      { id: 'teammate-4', name: 'Tomasz Nowak', chat: 'none' },
      { id: 'teammate-5', name: 'Priya Nair', chat: 'archived' },
    ],
  },
  play: async (context) => {
    const { canvasElement, userEvent } = context
    const body = portal(canvasElement)
    const { innerHeight, innerWidth } = canvasElement.ownerDocument.defaultView as Window
    const search = await openSearch(context)
    const rows = await body.findAllByRole('option')
    const dialog = body.getByRole('dialog').getBoundingClientRect()
    await expect(dialog.right).toBeLessThanOrEqual(innerWidth)
    await expect(dialog.bottom).toBeLessThanOrEqual(innerHeight)
    for (const row of rows) await expect(row.scrollWidth).toBeLessThanOrEqual(row.clientWidth)
    const longName = within(rows[0]).getByText('Maximiliana Vandenberghe-Fitzgerald')
    await expect(longName.scrollHeight).toBeLessThanOrEqual(longName.clientHeight)
    const verb = textBox(within(rows[1]).getByText('Open chat'))
    const name = textBox(within(rows[1]).getByText('Nadia Rahman'))
    await expect(Math.abs(verb.left - name.left)).toBeLessThan(1)
    await expect(verb.top).toBeGreaterThanOrEqual(name.bottom)
    await userEvent.keyboard('{ArrowUp}')
    const last = body.getByRole('option', { selected: true })
    await expect(last).toHaveTextContent('Priya Nair')
    await expect(last.getBoundingClientRect().bottom).toBeLessThanOrEqual(dialog.bottom)
    await userEvent.keyboard('{Enter}')
    const reason = await within(last).findByText('Priya Nair is on leave until 04/01/2027 and cannot get new messages.')
    await expect(reason.getBoundingClientRect().bottom).toBeLessThanOrEqual(dialog.bottom)
    await userEvent.type(search, 'a')
    const first = body.getByRole('option', { selected: true })
    await expect(first).toHaveTextContent('Maximiliana Vandenberghe-Fitzgerald')
    await expect(first.getBoundingClientRect().top).toBeGreaterThanOrEqual(search.getBoundingClientRect().bottom)
  },
}

/** In the dark theme. */
export const Dark: Story = {
  globals: { theme: 'dark' },
  play: async (context) => {
    await openSearch(context)
    await expect(await portal(context.canvasElement).findAllByRole('option')).toHaveLength(5)
  },
}
