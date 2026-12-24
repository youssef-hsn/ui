import type { Meta, StoryObj } from '@storybook/react-vite'
import { Archive, Pencil, Trash2 } from 'lucide-react'
import { useState } from 'react'
import { expect, fn, spyOn, within } from 'storybook/test'

import { ProgressCount } from '@/components/ProgressCount/ProgressCount'
import { RowActions } from '@/components/RowActions/RowActions'
import { StatusChip } from '@/components/StatusChip/StatusChip'
import { makeCustomers } from '@/storyKit/orderEntryData'

import { ActionDisplayPicker, type ActionDisplayPickerProps } from './ActionDisplayPicker'
import { DEFAULT_DISPLAY_PREFERENCES, type DisplayPreferences } from './displayPreferences'
import { useDisplayPreferences } from './displayPreferencesContext'
import { DisplayPreferencesProvider } from './DisplayPreferencesProvider'

const STORAGE_KEY = 'story-display-preferences'

function ControlledPicker(args: ActionDisplayPickerProps) {
  const [value, setValue] = useState(args.value)
  return (
    <ActionDisplayPicker
      {...args}
      value={value}
      onChange={(next) => {
        setValue(next)
        args.onChange(next)
      }}
    />
  )
}

const CUSTOMERS = makeCustomers(4).map((customer, index) => ({ ...customer, isActive: index !== 2, packed: [5, 3, 0, 8][index] ?? 0, items: [5, 8, 4, 12][index] ?? 0 }))

function CustomersTable() {
  return (
    <div className="overflow-x-auto rounded-lg border">
      <table className="w-full text-sm">
        <caption className="sr-only">Customers</caption>
        <thead className="bg-muted text-start text-muted-foreground">
          <tr>
            <th scope="col" className="px-4 py-2.5 text-start font-medium">Customer</th>
            <th scope="col" className="px-4 py-2.5 text-start font-medium">Status</th>
            <th scope="col" className="px-4 py-2.5 text-start font-medium">Items packed</th>
            <th scope="col" className="px-4 py-2.5 text-end font-medium">Actions</th>
          </tr>
        </thead>
        <tbody className="divide-y">
          {CUSTOMERS.map((customer) => (
            <tr key={customer.id}>
              <td className="whitespace-nowrap px-4 py-2 font-medium">{customer.name}</td>
              <td className="px-4 py-2">
                <StatusChip
                  label={customer.isActive ? 'Active' : 'Inactive'}
                  tone={customer.isActive ? 'success' : 'neutral'}
                  actionLabel={customer.isActive ? 'Deactivate' : 'Activate'}
                  actionTone={customer.isActive ? 'neutral' : 'success'}
                  onAction={() => {}}
                />
              </td>
              <td className="px-4 py-2">
                <ProgressCount variant="ring" value={customer.packed} total={customer.items} label={`Items packed for ${customer.name}`} />
              </td>
              <td className="px-4 py-2">
                <RowActions
                  label={`Actions for ${customer.name}`}
                  actions={[
                    { id: 'edit', label: 'Edit', icon: Pencil },
                    { id: 'archive', label: 'Archive', icon: Archive },
                    { id: 'delete', label: 'Delete', icon: Trash2, tone: 'danger', startsGroup: true },
                  ]}
                />
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}

function PreferenceSetting() {
  const { preferences, setPreference } = useDisplayPreferences()
  return <ActionDisplayPicker value={preferences.actionDisplay} onChange={(next) => setPreference('actionDisplay', next)} />
}

const Workspace = () => (
  <div className="grid gap-6">
    <PreferenceSetting />
    <CustomersTable />
  </div>
)

const meta = {
  title: 'Components/ActionDisplayPicker',
  component: ActionDisplayPicker,
  parameters: {
    docs: {
      description: {
        component: [
          'The account setting that decides how every action button looks. Each choice shows real action buttons in that style, so nobody has to guess what "icons only" means. It applies at once; there is no save button.',
          '**State.** The picker is controlled. `DisplayPreferencesProvider` holds the choice: by default it saves to this browser and follows changes made in other tabs. Pass it `value` and `onChange` to keep preferences on the account instead.',
          '**Optimization.** Saved data is checked once when it is read. Anything broken or unknown becomes the default, `hybrid`, so an old or edited value can never break a table.',
        ].join('\n\n'),
      },
    },
  },
  tags: ['autodocs'],
  render: (args) => <ControlledPicker {...args} />,
  args: { value: 'hybrid', onChange: fn() },
  beforeEach: () => {
    window.localStorage.removeItem(STORAGE_KEY)
    return () => window.localStorage.removeItem(STORAGE_KEY)
  },
} satisfies Meta<typeof ActionDisplayPicker>

export default meta
type Story = StoryObj<typeof meta>

/** Three choices, each previewing itself. Arrow keys move between them. */
export const Default: Story = {
  play: async ({ args, canvas, userEvent }) => {
    await expect(canvas.getByRole('radio', { name: 'Icons and text' })).toBeChecked()
    await userEvent.click(canvas.getByText('Icons only'))
    await expect(args.onChange).toHaveBeenCalledWith('icon')
    await expect(canvas.getByRole('radio', { name: 'Icons only' })).toHaveAccessibleDescription('Most compact, names on hover')
  },
}

/** Changing the setting restyles every table below it and is remembered in this browser. */
export const DrivesEveryTable: Story = {
  render: () => (
    <DisplayPreferencesProvider storageKey={STORAGE_KEY}>
      <Workspace />
    </DisplayPreferencesProvider>
  ),
  play: async ({ canvas, userEvent }) => {
    await expect(canvas.getAllByRole('button', { name: 'More actions' })).toHaveLength(4)
    await userEvent.click(canvas.getByText('Icons only'))
    await expect(canvas.queryByRole('button', { name: 'More actions' })).toBeNull()
    await expect(canvas.getAllByRole('button', { name: 'Delete' })).toHaveLength(4)
    await expect(window.localStorage.getItem(STORAGE_KEY)).toBe('{"actionDisplay":"icon"}')
  },
}

/** A damaged saved value falls back to icons and text. */
export const DamagedSavedValue: Story = {
  render: () => (
    <DisplayPreferencesProvider storageKey={STORAGE_KEY}>
      <PreferenceSetting />
    </DisplayPreferencesProvider>
  ),
  beforeEach: () => window.localStorage.setItem(STORAGE_KEY, '{"actionDisplay":"emoji"'),
  play: async ({ canvas }) => {
    await expect(canvas.getByRole('radio', { name: 'Icons and text' })).toBeChecked()
  },
}

/** With browser storage blocked, the choice still applies until the page reloads. */
export const BlockedStorage: Story = {
  ...DamagedSavedValue,
  beforeEach: () => {
    const block = () => {
      throw new DOMException('Blocked', 'SecurityError')
    }
    const read = spyOn(Storage.prototype, 'getItem').mockImplementation(block)
    const write = spyOn(Storage.prototype, 'setItem').mockImplementation(block)
    return () => {
      read.mockRestore()
      write.mockRestore()
    }
  },
  play: async ({ canvas, userEvent }) => {
    await expect(canvas.getByRole('radio', { name: 'Icons and text' })).toBeChecked()
    await userEvent.click(canvas.getByText('Text only'))
    await expect(canvas.getByRole('radio', { name: 'Text only' })).toBeChecked()
  },
}

function SwitchingPeople() {
  const [person, setPerson] = useState('first')
  return (
    <DisplayPreferencesProvider storageKey={`${STORAGE_KEY}-${person}`}>
      <PreferenceSetting />
      <button type="button" className="mt-4 text-sm underline" onClick={() => setPerson('second')}>
        Switch person
      </button>
    </DisplayPreferencesProvider>
  )
}

/** One storage key per person on a shared computer. Changing the key loads that person’s choice. */
export const SharedComputer: Story = {
  render: () => <SwitchingPeople />,
  beforeEach: () => {
    window.localStorage.setItem(`${STORAGE_KEY}-first`, '{"actionDisplay":"icon"}')
    return () => window.localStorage.removeItem(`${STORAGE_KEY}-first`)
  },
  play: async ({ canvas, userEvent }) => {
    await expect(canvas.getByRole('radio', { name: 'Icons only' })).toBeChecked()
    await userEvent.click(canvas.getByRole('button', { name: 'Switch person' }))
    await expect(canvas.getByRole('radio', { name: 'Icons and text' })).toBeChecked()
  },
}

const onSaveToAccount = fn()

function AccountOwned() {
  const [account, setAccount] = useState<DisplayPreferences>(DEFAULT_DISPLAY_PREFERENCES)
  return (
    <DisplayPreferencesProvider
      value={account}
      storageKey={STORAGE_KEY}
      onChange={(next) => {
        setAccount(next)
        onSaveToAccount(next)
      }}
    >
      <Workspace />
    </DisplayPreferencesProvider>
  )
}

/** The app owns the value and saves it to the account, so it follows the person to every device. */
export const SavedToAccount: Story = {
  render: () => <AccountOwned />,
  play: async ({ canvas, userEvent }) => {
    onSaveToAccount.mockClear()
    await userEvent.click(canvas.getByText('Text only'))
    await expect(onSaveToAccount).toHaveBeenCalledWith({ actionDisplay: 'text' })
    await expect(window.localStorage.getItem(STORAGE_KEY)).toBeNull()
    await expect(within(canvas.getByRole('table')).getAllByRole('button', { name: 'Edit' })[0]?.querySelector('svg')).toBeNull()
  },
}

/** The dark theme. */
export const Dark: Story = { globals: { theme: 'dark' } }

/** Mirrored for right-to-left layouts. */
export const RightToLeft: Story = { ...DrivesEveryTable, play: undefined, globals: { direction: 'rtl' } }
