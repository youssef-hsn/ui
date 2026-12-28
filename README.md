# ui

**A public Storybook that captures the component styles and UX patterns I like to reuse — a reference my AI agents (and I) build against to reproduce a consistent look across projects.**

Live at **[storybook.youssefalhassan.com](https://storybook.youssefalhassan.com)**.

## Why this exists

Agents rebuild UI from scratch on every project and drift from the style I actually want. Describing "my flavor" in a prompt each time is lossy and never quite lands.

This repo is the single source of truth for that flavor. Each component is a small, self-contained reference — rendered, documented, and accessible — that a person can browse and an agent can read programmatically. Point an agent here and it reproduces the look instead of reinventing it.

## How to use it

### Browse

- **Deployed:** [storybook.youssefalhassan.com](https://storybook.youssefalhassan.com)
- **Locally:** `pnpm install && pnpm storybook` → [localhost:6006](http://localhost:6006)

### For AI agents (MCP)

Storybook ships an **MCP endpoint** (`@storybook/addon-mcp`) that exposes the catalog to any MCP client. When `pnpm storybook` is running, the server is live at **`http://localhost:6006/mcp`**. The tools you'll use most:

| Tool | Purpose |
| --- | --- |
| `list-all-documentation` | List every component and doc entry (call this first). |
| `get-documentation` | Read the full docs + props for a component. |
| `preview-stories` | Get browser preview URLs for specific stories. |

The server also exposes `get-stories-by-component`, `get-documentation-for-story`, and `get-changed-stories` (send a `tools/list` request to see the full set). `run-story-tests` is available too, because `@storybook/addon-vitest` is installed.

Add it to another project so an agent can consult the catalog while it works. In Claude Code:

```bash
claude mcp add --transport http storybook-ui http://localhost:6006/mcp
```

Or point any MCP client at the same URL (`streamable-http` transport). The **public** `/mcp` endpoint is a follow-up — for now, run Storybook locally.

## Stack

Vite 7 · React 19 · TypeScript 5.9 · Storybook 10.5 (`@storybook/react-vite`) · Tailwind CSS v4 · Vitest 4 story tests (Chromium, with an a11y gate) · shadcn/ui primitives · TanStack Query · Zustand · pnpm / Node 22.

## Quickstart

```bash
pnpm install          # Node 22 (see .node-version), pnpm only
pnpm storybook        # the catalog — the primary way to work here → :6006
pnpm dev              # Vite demo host (App.tsx) → :5173
pnpm test             # unit tests + every story as a browser test, a11y included
pnpm build-storybook  # static catalog for deploy → storybook-static/
```

## Project layout

```
src/
  components/     # composed, flavor-bearing components — the real catalog
  components/ui/  # vendored shadcn/ui primitives (substrate, not curated)
  docs/           # Foundations, Workflow, and standalone Patterns docs pages
  storyKit/       # synthetic fixtures, fake sources, and decorators for stories
  stories/        # stock Storybook template — being replaced
  App.tsx main.tsx  # small Vite host for local component work
.storybook/       # Storybook config (main.ts, preview.tsx)
```

## Catalog

**Components**

- **CollapsibleSidebar** — a full navigation shell: icon rail, resizable boundary, mobile sheet, recents, user menu.
- **Combobox**, **LocalCombobox**, **RemoteCombobox** — one presentational combobox; accent- and script-insensitive local search; debounced, cancellable, paged server search with inline create.
- **QuickOpen** — a dialog that finds a record by name and opens it, with a verb on each row when records differ: Start chat, Open chat, Reopen chat.
- **FormDialog** — a create/edit dialog with a scrolling body, pinned error, and isolated submit.
- **DraftStack** (`DraftStackProvider`, `DraftHost`, `DraftTray`) — stacked, minimizable dialogs that depend on each other, with four bar styles: numbered, tabs, breadcrumb, and layers.
- **FilterSlab** — declarative, cascading filters in one slab.
- **StatusChip** — a status that doubles as its own change action, previewing the result on hover.
- **RowActions**, **ActionDisplayPicker** — table actions shown as icons and text, icons only, or text only, following one account preference.
- **EditableCell** — a table value you change where you read it, with the reason on the cell when a save fails.
- **LinkedRecords** — the records linked to this one, added and removed in place, with Undo and a refusal that names what is in the way. Goes on both records.
- **HistoryPanel** — who changed what, when, and why, in words, with a helper that turns stored events into sentences.
- **RecordPage**, **RecordFacts**, **SectionHeading** — one layout for every record: a bar that stays in view, lists, facts, and history.
- **Steps** — a multi-step flow as a line, timeline, segments, or compact, adapting to its container.
- **ProgressCount** — X out of Y as a fraction, sentence, ring, bar, dots, or blocks.
- **CheckboxField**, **CheckboxPills**, **CheckboxToggle** — a checkbox as a form field, a "pick any" set, and a toolbar filter.
- **HintTooltip** — a tooltip that can change without dropping focus, and explains unavailable controls on tap.
- **ViewSwitcher** — a segmented view toggle with labels that reveal on hover and focus.
- **AppTopBar** — a page header with a snap-resizable description and slots for the tray and view switcher.

**Docs pages**

- **Foundations/Shape** — why corners are squircles.
- **Workflow/Impeccable** — how components here get designed.
- **Patterns/Comboboxes** — choosing a combobox, state ownership, and optimizations.
- **Patterns/Quick open** — when to use it, how to adapt it to other records, and what the server provides.
- **Patterns/Checkboxes** — which checkbox to use, how it looks, and how it behaves.
- **Patterns/Linked records** — why a link belongs on both records, and how to add and remove one.
- **Patterns/Record page** — where everything about a record goes, and how the bar folds.
- **Patterns/History** — what to record, how to write it, and what to keep private.
- **Patterns/Table actions** — finishing small changes in the table: values, statuses, the next step, and the display preference.
- **Patterns/Steps and counts** — choosing a step layout and a way to show X out of Y.
- **Patterns/Interdependent dialogs** — the draft stack model, bars, and dialog handling.
- **Patterns/Control center** — a task-first home page, and how to use one to simplify multi-page actions.

## Status / roadmap

- [x] **Tailwind v4** wired, with semantic tokens and global squircle corners.
- [x] **Story tests** — every story runs in Chromium through `@storybook/addon-vitest`, with the a11y addon as a failing gate.
- [x] **Data-entry patterns** — comboboxes, form dialogs, the draft stack, and data-view extras.
- [ ] **Leftover `src/components/Button`** should be deleted in favor of the shadcn primitive.
- [ ] **No linter** yet (Biome planned).
- [ ] **Public `/mcp` endpoint** not served yet — local dev only.

See [CLAUDE.md](CLAUDE.md) for how components are structured and the full backlog.

## License

MIT © 2026 Youssef Al-Hassan — see [LICENSE](LICENSE).
