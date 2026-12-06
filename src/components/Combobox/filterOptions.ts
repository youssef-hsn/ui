import type { ComboboxOption } from './comboboxTypes'

const COMBINING_MARKS = /\p{M}/gu
const TATWEEL = /ـ/g
const WHITESPACE = /\s+/g
const LETTER_FORMS: Record<string, string> = { 'ٱ': 'ا', 'ى': 'ي', 'ة': 'ه' }
const LETTER_FORM_PATTERN = new RegExp(`[${Object.keys(LETTER_FORMS).join('')}]`, 'g')

/** Lowercases and strips accents, Arabic diacritics, tatweel, and letter-form variants so search ignores them. */
export function normalizeSearchText(text: string): string {
  return text
    .toLowerCase()
    .normalize('NFD')
    .replace(COMBINING_MARKS, '')
    .replace(LETTER_FORM_PATTERN, (letter) => LETTER_FORMS[letter] ?? letter)
    .replace(TATWEEL, '')
    .replace(WHITESPACE, ' ')
    .trim()
}

/** Options paired with their normalized label and searchable haystack, built once per options change. */
export type SearchIndex = ReadonlyArray<{ option: ComboboxOption; label: string; haystack: string }>

/** Normalizes every option once so each keystroke only does substring checks. */
export function buildSearchIndex(options: ComboboxOption[]): SearchIndex {
  return options.map((option) => ({
    option,
    label: normalizeSearchText(option.label),
    haystack: normalizeSearchText([option.label, option.description, option.code].filter(Boolean).join(' ')),
  }))
}

/** Keeps options containing every term token, label-prefix matches first, source order kept within each group. */
export function searchOptions(index: SearchIndex, term: string): ComboboxOption[] {
  const normalized = normalizeSearchText(term)
  if (normalized === '') return index.map((entry) => entry.option)
  const tokens = normalized.split(' ')
  const prefixMatches: ComboboxOption[] = []
  const otherMatches: ComboboxOption[] = []
  for (const entry of index) {
    if (!tokens.every((token) => entry.haystack.includes(token))) continue
    if (entry.label.startsWith(normalized)) prefixMatches.push(entry.option)
    else otherMatches.push(entry.option)
  }
  return [...prefixMatches, ...otherMatches]
}
