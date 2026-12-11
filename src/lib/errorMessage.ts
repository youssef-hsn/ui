const DEFAULT_FALLBACK = 'The request failed without a message. Check your connection and try again.'

const nonEmpty = (value: unknown): value is string => typeof value === 'string' && value.trim() !== ''

/** Turns any thrown value into the most specific human message available; `fallback` is the last resort. */
export function getErrorMessage(error: unknown, fallback: string = DEFAULT_FALLBACK): string {
  if (nonEmpty(error)) return error
  if (error instanceof Error && nonEmpty(error.message)) return error.message
  if (typeof error === 'object' && error != null && 'message' in error && nonEmpty(error.message)) return error.message
  return fallback
}
