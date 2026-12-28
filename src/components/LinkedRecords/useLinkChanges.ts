import { useEffect, useRef, useState } from 'react'

import type { ComboboxOption } from '@/components/Combobox/comboboxTypes'
import { getErrorMessage } from '@/lib/errorMessage'

import type { LinkAddOutcome, LinkBlocker, LinkedRecord } from './linkedRecordTypes'
import type { LinkedRecordsLabels } from './linkedRecordsLabels'

export const LIT_ROW_MS = 800

/** The line under the heading. `undoID` is the record that Undo would remove. */
export type LinkNoticeState = { tone: 'status' | 'alert'; message: string; undoID?: string }

/** The remove dialog. It keeps its record while closing, so the content does not change during the exit animation. */
export type Removal = {
  record: LinkedRecord
  isOpen: boolean
  isPending: boolean
  error?: string
  refusal?: { message: string; blockers: readonly LinkBlocker[] }
}

type UseLinkChangesOptions = {
  onAdd?: (option: ComboboxOption) => Promise<LinkAddOutcome>
  onRemove?: (record: LinkedRecord) => Promise<void>
  getBlockers?: (error: unknown) => readonly LinkBlocker[] | undefined
  labels: LinkedRecordsLabels
}

type Attempt<V> = { value: V } | { error: unknown }

const attempt = async <V>(run: () => Promise<V>): Promise<Attempt<V>> => {
  try {
    return { value: await run() }
  } catch (error) {
    return { error }
  }
}

/** Runs adds, undos, and removals, and owns what they leave on screen. A later add or undo, or unmounting, drops the result of an earlier one. A removal does not, so an add still in flight keeps its Undo. */
export function useLinkChanges({ onAdd, onRemove, getBlockers, labels }: UseLinkChangesOptions) {
  const headingRef = useRef<HTMLHeadingElement>(null)
  const noticeRef = useRef<HTMLDivElement>(null)
  const removeButtons = useRef(new Map<string, HTMLButtonElement>())
  const focusAfterClose = useRef<'heading' | 'row'>('row')
  const isMounted = useRef(false)
  const latestChange = useRef(0)
  const [isAdding, setIsAdding] = useState(false)
  const [isUndoing, setIsUndoing] = useState(false)
  const [notice, setNotice] = useState<LinkNoticeState>()
  const [litID, setLitID] = useState<string>()
  const [removal, setRemoval] = useState<Removal>()

  useEffect(() => {
    isMounted.current = true
    return () => {
      isMounted.current = false
    }
  }, [])

  useEffect(() => {
    if (litID == null) return
    const timer = setTimeout(() => setLitID(undefined), LIT_ROW_MS)
    return () => clearTimeout(timer)
  }, [litID])

  const startChange = () => ++latestChange.current

  const isFocusLostOrInNotice = () => {
    const active = document.activeElement
    return active == null || active === document.body || noticeRef.current?.contains(active) === true
  }

  const addRecord = async (option: ComboboxOption) => {
    if (onAdd == null || isAdding || isUndoing) return
    const change = startChange()
    setIsAdding(true)
    setNotice(undefined)
    setLitID(undefined)
    const result = await attempt(() => onAdd(option))
    if (!isMounted.current) return
    setIsAdding(false)
    if (change !== latestChange.current) return
    if ('error' in result) {
      setNotice({ tone: 'alert', message: getErrorMessage(result.error) })
      return
    }
    if (result.value === 'alreadyLinked') {
      setNotice({ tone: 'status', message: labels.alreadyLinked(option.label) })
      return
    }
    setNotice({ tone: 'status', message: labels.added(option.label), undoID: option.value })
    setLitID(option.value)
  }

  const undo = async (record: LinkedRecord) => {
    if (onRemove == null || isAdding || isUndoing) return
    const change = startChange()
    setIsUndoing(true)
    const result = await attempt(() => onRemove(record))
    if (!isMounted.current) return
    setIsUndoing(false)
    if (change !== latestChange.current) return
    if (isFocusLostOrInNotice()) headingRef.current?.focus()
    setLitID(undefined)
    setNotice('error' in result ? { tone: 'alert', message: getErrorMessage(result.error) } : undefined)
  }

  const openRemoval = (record: LinkedRecord) => setRemoval({ record, isOpen: true, isPending: false })

  const closeRemoval = () => {
    if (removal == null || removal.isPending) return
    focusAfterClose.current = 'row'
    setRemoval({ ...removal, isOpen: false })
  }

  const confirmRemoval = async () => {
    if (onRemove == null || removal == null || removal.isPending) return
    const { record } = removal
    setNotice(undefined)
    setLitID(undefined)
    setRemoval({ record, isOpen: true, isPending: true })
    const result = await attempt(() => onRemove(record))
    if (!isMounted.current) return
    if ('error' in result) {
      const blockers = getBlockers?.(result.error)
      const message = getErrorMessage(result.error)
      const failure = blockers != null && blockers.length > 0 ? { refusal: { message, blockers } } : { error: message }
      setRemoval({ record, isOpen: true, isPending: false, ...failure })
      return
    }
    focusAfterClose.current = 'heading'
    setRemoval({ record, isOpen: false, isPending: false })
  }

  const registerRemoveButton = (id: string) => (element: HTMLButtonElement | null) => {
    if (element == null) removeButtons.current.delete(id)
    else removeButtons.current.set(id, element)
  }

  const handleRemovalCloseFocus = (event: Event) => {
    event.preventDefault()
    const row = removal == null ? undefined : removeButtons.current.get(removal.record.id)
    const target = focusAfterClose.current === 'row' ? (row ?? headingRef.current) : headingRef.current
    target?.focus()
  }

  return {
    headingRef,
    noticeRef,
    isAdding,
    isUndoing,
    notice,
    litID,
    removal,
    addRecord,
    undo,
    openRemoval,
    closeRemoval,
    confirmRemoval,
    registerRemoveButton,
    handleRemovalCloseFocus,
  }
}
