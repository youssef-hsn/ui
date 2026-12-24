import type { StepsLabels } from './stepsLabels'
import type { StepItem } from './stepTypes'

/** What every step layout receives. */
export type StepsLayoutProps = {
  items: readonly StepItem[]
  label: string
  labels: StepsLabels
  onStepSelect?: (index: number) => void
}

type Breakpoints = { wide: string; narrow: string; labels: string }

const FEW: Breakpoints = { wide: 'hidden @md:block', narrow: '@md:hidden', labels: 'sr-only @lg:not-sr-only' }
const SOME: Breakpoints = { wide: 'hidden @lg:block', narrow: '@lg:hidden', labels: 'sr-only @3xl:not-sr-only' }
const MANY: Breakpoints = { wide: 'hidden @2xl:block', narrow: '@2xl:hidden', labels: 'sr-only @5xl:not-sr-only' }

/** More steps need more room before every label fits. Container sizes, so a narrow dialog adapts like a phone. */
export function stepBreakpoints(count: number): Breakpoints {
  if (count <= 3) return FEW
  return count <= 5 ? SOME : MANY
}
