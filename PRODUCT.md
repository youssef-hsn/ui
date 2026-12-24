# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

**Primary: AI coding agents working in the owner's other projects.** They read the catalog over MCP (component docs, props, stories) and rebuild its patterns inside a different codebase. They often never see the rendered page, so the story and the prop docs have to carry the whole design.

**Secondary: the owner**, who browses the Storybook to choose, compare, and refine patterns.

The site and the source are public, and visitors are welcome, but they do not drive decisions. When needs conflict, the agent's comes first, then the owner's.

**End users of the components:** people using any product app, consumer and general SaaS as much as internal tools. The current catalog leans toward data entry because that is where it started, not because that is its scope.

## Product Purpose

A canonical reference library of the owner's preferred component styles and UX patterns. Agents that rebuild UI from scratch on every project drift from the intended style, and describing that style in a prompt each time is lossy. This library replaces the description with something rendered, documented, and tested.

It succeeds when an agent that reads only a component's story and props reproduces it correctly and in the owner's style, in a project it has never seen.

## Positioning

The catalog curates how pieces are composed into a finished experience, not the pieces themselves. Primitives come from shadcn/ui, which every consuming project can generate for itself. What it adds is the interaction design one level up, with the reasoning written down: who owns which state, when not to use a pattern, and what happens in the edge cases.

## Operating Context

- **Consumed** through Storybook's MCP endpoint, served locally at `http://localhost:6006/mcp` while `pnpm storybook` runs, and browsed at [storybook.youssefalhassan.com](https://storybook.youssefalhassan.com).
- **Reproduced, not installed.** The package is private and unpublished. Consuming projects rebuild a component from its docs or copy its source, on their own React, Tailwind, and shadcn/ui setup.
- **Two kinds of page:** component stories, and docs pages (Foundations, Workflow, Patterns) that explain choices spanning several components.

## Capabilities and Constraints

- **In scope:** complex, composed components. **Out of scope:** authoring, restyling, or writing stories for base primitives in `src/components/ui/`.
- **A component without a story does not exist** to the catalog or to MCP. Every variant and state needs one, and behavior is proven by `play` functions that run as browser tests.
- **All copy is replaceable.** Components take a `labels` prop over English defaults.
- **Synthetic data only.** No production data, and no reference to the private projects a pattern may have come from.
- **Terminology:** a *draft* is a minimizable dialog that keeps its state; the *tray* is where minimized drafts wait; a *source* is what feeds a remote combobox or a quick open dialog; a *blocked* field is waiting on another field's value.

**Not available yet:** a public `/mcp` endpoint, and automated story runs in dark mode.

## Evidence on Hand

- **Components and stories:** `src/components/`, with the current list under "Catalog" in `README.md`.
- **Pattern rationale:** `src/components/Combobox/Comboboxes.mdx`, `src/components/DraftStack/Drafts.mdx`, and `src/docs/`.
- **Synthetic fixtures:** `src/storyKit/` (customers, cities, regions, products, warehouses, teammates).

There are no testimonials, adoption figures, usability studies, or named customers. Do not invent any.

## Product Principles

1. **The docs are the product.** If an agent could not reproduce a behavior from the story and props, the component is unfinished, however well it renders.
2. **Curate compositions, not primitives.** Add something only when the value is in how the pieces work together.
3. **Say when not to use it.** Each pattern names the lighter alternative and where it stops being the right choice.
4. **Never lose the user's work.** Interruptions, stray clicks, and missing records must not cost anyone what they have already entered.
5. **Stay general.** Fixtures may come from one domain, but a component should make sense in any product app.

## Accessibility & Inclusion

- **WCAG 2.2 AA** is the standard for every component. The automated axe check fails the tests, but passing it is the minimum, not proof of conformance.
- **Full right-to-left support is a release requirement.** A component that breaks in RTL is a defect, not a follow-up.
- **Script-aware search:** local search ignores case, Latin accents, and Arabic diacritics and letter forms.
- **Interactive targets** are at least 36 px (32 px in dense rows), above the 24 px AA minimum.
- **Reduced motion** is respected by every animation.
