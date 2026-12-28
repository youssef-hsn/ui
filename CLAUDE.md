# CLAUDE.md

Guidance for any agent working **inside this repo**. Read it fully before adding or changing components.

## 1. What this is — and the prime directive

This repo is a **canonical reference library of preferred component styles and UX**. Every component here is read by *other agents over MCP* (see §9) and reused across other projects.

### Scope — complex components only

This library curates **complex, composed UI/UX components** — the ones that carry real interaction design and the house flavor. `CollapsibleSidebar` is the shape of the work: a full navigation shell (collapsible rail, responsive/mobile sheet, nav sections, user menu) assembled from smaller pieces. The value this repo adds lives *one level up* from primitives — in how pieces are put together into a polished, on-flavor experience.

**Base components are not the product.** Primitives — `Button`, `Input`, `Avatar`, `Tooltip`, `Separator`, `Sheet`, `DropdownMenu`, and the like — are plain [shadcn/ui](https://ui.shadcn.com/) pieces that depend only on the framework (React) and packages (Radix UI, `class-variance-authority`, `tailwind-merge`) that **every consuming project already has**. They are identical wherever they land, so there is nothing to curate. They live under [`src/components/ui/`](src/components/ui/) purely as the **substrate** the complex components compose from — a downstream project regenerates them from shadcn rather than importing them from here.

> Don't hand-author, re-flavor, or write stories for base primitives in this repo — duplicating something a project already gets from shadcn teaches downstream agents nothing. Reach for a primitive, compose complex components, and document *those*.

So the product is **consistency + complete stories + accessibility** — not just code that renders. A complex component that works but has no story, drifts from the flavor, or fails a11y is a **defect**, because it teaches downstream agents the wrong thing.

> Optimize every change for: "Will an agent that reads only the story and props reproduce this correctly and on-flavor?"

## 2. Stack & commands

Vite 7 · React 19 · TypeScript 5.9 (strict) · Storybook 10.5 (`@storybook/react-vite`) · Tailwind v4 · Vitest 4 (story tests in Chromium) · **pnpm only** / Node 22.

| Command | Does |
| --- | --- |
| `pnpm storybook` | The catalog + MCP server (`:6006`). **Primary workflow.** |
| `pnpm dev` | Vite host (`App.tsx`) for quick manual checks (`:5173`). |
| `pnpm build` | Type-check (`tsc -b`) then production build. Run before declaring done. |
| `pnpm build-storybook` | Static catalog → `storybook-static/` (what gets deployed). |
| `pnpm test` | Every Vitest project: unit tests plus every story as a Chromium test with the a11y gate. Run before declaring done. |
| `pnpm test:unit` | `src/**/*.test.ts` in Node — pure logic only. |
| `pnpm test:stories` | Every story in Chromium (`play` functions + axe). Pass a path to run one file. |

## 3. Golden rules

- **Never ship a component without a story.** No story = invisible to the catalog and to MCP (§7).
- **Match what already exists.** Read a neighboring component and the tokens (§4) first; reuse before you invent.
- **Utilities over ad-hoc CSS.** Style with Tailwind classes; when a value recurs, promote it to a `@theme` token.
- **Stay accessible.** Semantic elements, labels, visible focus (§8).
- **Edit the primitive, don't fork it.** Extend an existing component before creating a near-duplicate.
- **Types are strict and props are documented.** Every prop typed + JSDoc'd — that JSDoc drives Storybook controls and autodocs.
- **Run `/impeccable critique` and `/impeccable audit` on every new composed component**; fix P0/P1 before calling it done (see Workflow/Impeccable).

## 4. The flavor — friendly / rounded

Design principles, in priority order:

1. **Soft, generous radii** — nothing sharp; pills and rounded rectangles.
2. **A confident blue accent** — a friendly royal-blue signature, used deliberately, not everywhere.
3. **Comfortable density** — roomy padding and spacing; let things breathe.
4. **Subtle, friendly motion** — short, eased transitions; never flashy.
5. **Clean, legible type** — a neutral sans; weight for hierarchy, not decoration.
6. **Squircle corners** — `corner-shape: squircle` is global; use `corner-round` only for true circles; never polyfill (see Foundations/Shape).

Copy-pasteable **token seed** (a *starting point* — the committed tokens & components are the real source of truth; reconcile with them rather than overriding blindly):

```css
@theme {
  /* Blue accent — the signature. oklch(lightness chroma hue) */
  --color-accent-50:  oklch(0.97 0.02 255);
  --color-accent-100: oklch(0.93 0.05 257);
  --color-accent-500: oklch(0.55 0.20 258);  /* default accent */
  --color-accent-600: oklch(0.48 0.19 260);  /* hover */
  --color-accent-700: oklch(0.42 0.17 262);  /* active */

  /* Soft radii — friendly everywhere */
  --radius-sm:   0.5rem;
  --radius-md:   0.75rem;
  --radius-lg:   1rem;
  --radius-xl:   1.5rem;
  --radius-full: 9999px;   /* pills */

  /* Subtle motion */
  --ease-soft: cubic-bezier(0.4, 0, 0.2, 1);
  --default-transition-duration: 150ms;

  /* Type */
  --font-sans:    "Inter", system-ui, sans-serif;
  --font-display: "Inter", system-ui, sans-serif;
}
```

Tokens in `@theme` become **both** utility classes (`bg-accent-500`, `rounded-lg`, `ease-soft`) **and** CSS variables (`var(--color-accent-500)`) — that dual nature is the mechanism that ports this flavor into other projects. Prefer generous radii (`rounded-lg`/`rounded-full`) and comfortable padding (`px-4 py-2.5`+) to express density.

## 5. Styling = Tailwind (utility-first)

Style with Tailwind utilities. Define shared design decisions as `@theme` tokens so the look is portable; when a raw value shows up more than once, make it a token.

Current setup:

- **Tailwind v4** via `@tailwindcss/vite`, imported once in `src/main.tsx` and once in `.storybook/preview.tsx`.
- **Tokens** live in [`src/index.css`](src/index.css): shadcn-style CSS variables (`--primary`, `--muted`, …) mapped into `@theme inline`, plus `success`/`success-foreground` and `warning`/`warning-foreground` for status tones, and `primary-deep` for blue text (`primary` is too light on `accent`). Use the semantic utilities (`bg-primary`, `text-muted-foreground`, `bg-success`), never raw colors.
- **Squircle corners** are a global base rule (`corner-shape: squircle` on every element); `corner-round` restores a true circle (§4, Foundations/Shape).
- **Logical utilities only** (`ms/me/ps/pe/start/end/text-start`), and forward-pointing chevrons get `rtl:rotate-180`. The Storybook toolbar has a Direction switch for checking RTL.

## 6. Golden path — adding a component

This path is for **complex components** (§1) — base primitives come from shadcn/ui and aren't authored here. The `Badge` below is deliberately small to show the *authoring conventions* (folder layout, JSDoc'd props, one story per state) at a glance; apply the same conventions to the real, composed components you add.

Every component is a folder with a co-located story:

```
src/components/<Name>/
  <Name>.tsx          # typed props + JSDoc on each prop
  <Name>.stories.tsx  # CSF3, one story per variant/state
```

**Component** — typed, documented, styled with utilities:

```tsx
// src/components/Badge/Badge.tsx
import type { ReactNode } from 'react'

export interface BadgeProps {
  /** Label content. */
  children: ReactNode
  /** Visual tone. */
  tone?: 'neutral' | 'accent' | 'success'
  /** Render a dismiss button; called when it's clicked. */
  onDismiss?: () => void
}

/** A small, rounded status pill. Calm and quiet. */
export function Badge({ children, tone = 'neutral', onDismiss }: BadgeProps) {
  const tones = {
    neutral: 'bg-gray-100 text-gray-700',
    accent: 'bg-accent-100 text-accent-700',
    success: 'bg-green-100 text-green-700',
  }
  return (
    <span
      className={`inline-flex items-center gap-1 rounded-full px-3 py-1 text-sm font-medium ${tones[tone]}`}
    >
      {children}
      {onDismiss && (
        <button type="button" onClick={onDismiss} aria-label="Dismiss" className="rounded-full">
          ×
        </button>
      )}
    </span>
  )
}
```

**Story** — the spec (§7). Import path is `@storybook/react-vite`; `fn` is from `storybook/test`:

```tsx
// src/components/Badge/Badge.stories.tsx
import type { Meta, StoryObj } from '@storybook/react-vite'
import { fn } from 'storybook/test'

import { Badge } from './Badge'

const meta = {
  title: 'Components/Badge',
  component: Badge,
  parameters: { layout: 'centered' },
  tags: ['autodocs'],
  argTypes: {
    tone: { control: 'select', options: ['neutral', 'accent', 'success'] },
  },
  args: { children: 'Badge', onDismiss: fn() },
} satisfies Meta<typeof Badge>

export default meta
type Story = StoryObj<typeof meta>

export const Neutral: Story = {}
export const Accent: Story = { args: { tone: 'accent' } }
export const Success: Story = { args: { tone: 'success' } }
export const Dismissible: Story = { args: { tone: 'accent', onDismiss: fn() } }
```

Use `title: 'Components/<Name>'` (not the stock `Example/*`). Docs-only pages use `Foundations/*`, `Workflow/*`, or `Patterns/*`.

**Conventions the composed components follow:**

- **Copy comes through a `labels` prop** merged over exported English defaults (`DEFAULT_<X>_LABELS`); interpolated labels are functions.
- **Logical utilities only**, ≥ 36 px targets (`h-9`/`size-9`, `size-8` in dense rows), `focus-visible:ring-[3px] focus-visible:ring-ring/50`, and a tooltip on every icon-only button.
- **Motion** is 150–200 ms ease-out with a `motion-reduce:` fallback.
- **Table actions go through `RowActions`**, never loose icon buttons, so they follow the account's display preference (`hybrid` by default). A status that can change is a pressable `StatusChip`. See Patterns/Table actions.
- **A link between two records shows on both**, through `LinkedRecords`, stored once and refreshed on both pages. See Patterns/Linked records.
- **A record's page is a `RecordPage`**: actions in the bar, lists in the wide column, facts beside them, `HistoryPanel` last. See Patterns/Record page and Patterns/History.
- **A record's name that links to it is `text-primary-deep`**, underlined only inside running text.
- **Progress goes through `Steps` or `ProgressCount`** — don't hand-build "X / Y" text or step circles. See Patterns/Steps and counts.
- **Shared story fixtures** live in [`src/storyKit/`](src/storyKit/): synthetic order-entry data and teammates, a fake paged source, decorators (`withQueryClient`, `withOrderEntry`, `withStockLinks`, `withDraftWorkspace`, `withLargeText`), and demo forms. Never use production data.

## 7. Stories are the spec

Because agents consume stories, a thin story leaves the component effectively **undocumented**:

- **Cover every variant and state** — default, each variant, hover/disabled/loading/empty as applicable.
- **Name stories by intent** (`Dismissible`, `Loading`) — not `Story1`.
- **Wire `argTypes` controls** so props are explorable.
- **Write an autodocs description** (JSDoc on the component + props; `tags: ['autodocs']`), including a **State** paragraph (what it owns, what the caller owns) and an **Optimization** paragraph.
- **Prove behavior with `play` functions.** Every story runs as a Vitest browser test (`pnpm test:stories`). Take `canvas` and `userEvent` from the play context; query portaled UI (popovers, dialogs, menus) with `portal(canvasElement)` from `src/storyKit/portal.ts`, and wait for Radix exit animations (`waitForPopoverToClose`) before the story ends.
- **The a11y gate fails the test** (`parameters.a11y.test = 'error'` globally). Opt out only with `'todo'` plus a line in §11.

## 8. Accessibility

`@storybook/addon-a11y` is on — use it.

- Semantic elements (`<button>`, `<nav>`, `<label>`); ARIA only to fill real gaps.
- Every interactive control has an accessible name (text or `aria-label`).
- Keep a **visible focus state**; never remove outlines without replacing them.
- Stories should pass the a11y panel with no violations before you're done.

## 9. How this is consumed (MCP)

`@storybook/addon-mcp` (in [.storybook/main.ts](.storybook/main.ts)) serves an MCP endpoint at **`http://localhost:6006/mcp`** whenever `pnpm storybook` runs. Primary tools: `list-all-documentation`, `get-documentation`, `preview-stories` (also `get-stories-by-component`, `get-documentation-for-story`, `get-changed-stories`; `run-story-tests`, available because `@storybook/addon-vitest` is installed). MDX docs pages (Foundations, Workflow, Patterns) are served over MCP too.

This is *why* stories and prop docs matter: they're the payload agents read. Sanity-check the server:

```bash
curl -X POST http://localhost:6006/mcp \
  -H 'Content-Type: application/json' \
  -d '{"jsonrpc":"2.0","id":1,"method":"tools/list","params":{}}'
```

Public `/mcp` is a follow-up; local dev only for now.

## 10. Don't

- ❌ Ship a complex component without a story.
- ❌ Hand-author, re-style, or write stories for base primitives (`src/components/ui/*`) — they're vendored shadcn/ui, regenerated downstream (§1).
- ❌ Keep or add stock/demo components.
- ❌ Hardcode a value that belongs in a `@theme` token.
- ❌ Reach for ad-hoc CSS when a utility exists.
- ❌ Switch package managers (pnpm only) or loosen strict TypeScript.

## 11. Current gaps / backlog

Honest state — fix these as you go:

- [ ] **Leftover `src/components/Button/Button.tsx`** — a stock primitive duplicating [`ui/button.tsx`](src/components/ui/button.tsx). Delete it, don't give it a story (base primitives aren't curated here — §1).
- [ ] **No linter** — Biome is the intended toolchain; until then, match the existing style by hand.
- [ ] **Follow-up pattern candidates** — a wizard kit, fill-upward cascading selects, a lazy paged tree board, a realtime notification bell, a generated-code preview field, drill-down links that carry filters, reading-preference controls, a focus-page form shell, and the control center pieces (shortcut, notes panel) that Patterns/Control center describes without components.
- [ ] **Public `/mcp` not served** — local dev only.
- [ ] **No dark-theme story run** — the a11y gate runs in light mode only; add a second Vitest storybook project with `initialGlobals: { theme: 'dark' }` (Storybook's documented pattern) so dark contrast can't regress.
- [ ] **Layers draft bar slivers are 28 px tall** — below the 36 px target; consider a taller hit area that keeps the 1.75 rem visual.
- [ ] **Blocked remote filter with an unknown label shows "Loading…"** — e.g. a shared link sets a city with no region; pass `initialOptions` or resolve the label so the trigger doesn't imply a pending request.
- [ ] **Manual checks pending** — hover-only reveals (StatusChip, ViewSwitcher) and AppTopBar pointer-drag can't be exercised by synthetic events; walk every new story in RTL; wheel/touch-scroll a long paged list in `RemoteCombobox › InsideDialog` in Chrome and Safari; try `QuickOpen` on a real phone with the keyboard up.
- [ ] **Connected records, manual checks** — the result line of `LinkedRecords` and the saved line of `EditableCell` in a real screen reader; `RecordPage` printed and in a window under 32rem tall.
- [ ] **No `DESIGN.md`** — run `/impeccable document` so critiques read this library's flavor ([`PRODUCT.md`](PRODUCT.md) covers the product side).
- [ ] **Focus rings are about 2:1** — `ring-ring/50` measures 2.10:1 in light and 2.07:1 in dark, below the 3:1 for non-text contrast. Raise it everywhere at once, not per component.
- [ ] **`RemoteCombobox` loses its highlight after a search** — when the new rows arrive from the server, `cmdk` highlights none of them, so Enter does nothing until an arrow key is pressed. `aria-activedescendant` points at a missing element there and in `LocalCombobox`. `QuickOpen` keeps its own highlight and has neither problem.
- [ ] **Highlighted rows are faint** — `bg-accent` is 1.09:1 against the panel in light and 1.38:1 in dark. `QuickOpen` adds a ↵ icon; comboboxes and menus have only the tint. Raise it everywhere at once.
- [ ] **`NavUser` › `MenuOpen` a11y is `todo`** — with the menu open, axe flags `aria-hidden-focus` on the Radix-hidden sibling subtree. Fix it, then drop the story's `a11y: { test: 'todo' }`.
