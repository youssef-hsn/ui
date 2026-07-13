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

The server also exposes `get-stories-by-component`, `get-documentation-for-story`, and `get-changed-stories` (send a `tools/list` request to see the full set). `run-story-tests` appears only if `@storybook/addon-vitest` is installed.

Add it to another project so an agent can consult the catalog while it works. In Claude Code:

```bash
claude mcp add --transport http storybook-ui http://localhost:6006/mcp
```

Or point any MCP client at the same URL (`streamable-http` transport). The **public** `/mcp` endpoint is a follow-up — for now, run Storybook locally.

## Stack

Vite 7 · React 19 · TypeScript 5.9 · Storybook 10.5 (`@storybook/react-vite`) · Tailwind CSS v4 *(planned — see roadmap)* · pnpm / Node 22.

## Quickstart

```bash
pnpm install          # Node 22 (see .node-version), pnpm only
pnpm storybook        # the catalog — the primary way to work here → :6006
pnpm dev              # Vite demo host (App.tsx) → :5173
pnpm build-storybook  # static catalog for deploy → storybook-static/
```

## Project layout

```
src/
  components/     # canonical, flavor-bearing components — the real catalog (Button/…)
  stories/        # stock Storybook template — being replaced
  App.tsx main.tsx  # small Vite host for local component work
.storybook/       # Storybook config (main.ts, preview.tsx)
```

## Status / roadmap

Honest current state — this is early:

- [ ] **Tailwind v4 not wired yet.** The target styling convention is Tailwind v4 (CSS-first `@theme` tokens); components currently use inline styles and are being migrated.
- [ ] **`Button` has no story** yet, so it's invisible in the catalog and over MCP.
- [ ] **Stock `Example/*` template** stories still ship and should be removed.
- [ ] **Public `/mcp` endpoint** not served yet — local dev only.

See [CLAUDE.md](CLAUDE.md) for how components are structured and the full backlog.

## License

MIT © 2026 Youssef Al-Hassan — see [LICENSE](LICENSE).
