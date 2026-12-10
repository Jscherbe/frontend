---
intro: General-purpose flexbox micro layout for small 1D arrangements (toolbars, title + action lockups, button groups, meta lines, centered states, and vertical stacks) with RTL-safe visual alignment, child tension elements, and gap control.
---

## Overview

`.pack` is a general-purpose flexbox micro layout for ad-hoc 1D arrangements: on-the-fly toolbars, title + action lockups, inner layouts of callouts and cards, button/tag groups, meta lines, centered empty states, and vertical stacks.

A bare `.pack` defaults to a **horizontal row**, **vertically centered** (`align-items: center`), **non-wrapping** (`flex-wrap: nowrap`), with the **default gap** (`units.get("default")`). It adds no borders, padding, or outer margins, so it composes cleanly inside other components.

## Mental Model

Rather than mirroring raw flexbox axes (where `align-items` and `justify-content` swap meaning when `flex-direction` changes), `.pack` is built around two concepts:

1. **Visual, direction-independent, RTL-safe container alignment:**
   - `--top` and `--bottom` **always** mean vertical alignment, whether in a row or a `--stack`.
   - `--start` and `--end` **always** mean inline (horizontal) alignment, using logical flex values so layouts flip automatically under `dir="rtl"`.
   - `--center` centers on both axes; `--justified` spreads items apart.
2. **Child tension elements (no base `__item` class needed):**
   - Direct children declare how they behave (`__push`, `__pull`, `__grow`, `__fixed`, `__full`), supporting multi-group toolbars and bottom-pinned footers without wrapper elements.

### Container Modifiers

| Class | Effect | Intent |
| --- | --- | --- |
| `.pack--wrap` | `flex-wrap: wrap` | Wrapping rows of tags, chips, buttons |
| `.pack--stack` | `flex-direction: column; align-items: stretch` | Vertical stack |
| `.pack--equal` | `> * { flex: 1 1 0; min-width: 0 }` | Equal-width direct children (action pairs, stat strips) |
| `.pack--justified` | `justify-content: space-between` | Spreads first and last items apart |
| `.pack--center` | `justify-content: center; align-items: center` | Centers on both axes |
| `.pack--baseline` | `align-items: baseline` | Typographic baseline alignment |
| `.pack--stretch` | `align-items: stretch` | Stretch children along the cross axis |
| `.pack--top` | Vertical start (row or stack) | Align items to the top |
| `.pack--bottom` | Vertical end (row or stack) | Align items to the bottom |
| `.pack--start` | Inline start (row or stack, RTL-safe) | Align items to the inline start |
| `.pack--end` | Inline end (row or stack, RTL-safe) | Align items to the inline end |

### Child Elements

| Class | Row Behavior | Stack Behavior | Intent |
| --- | --- | --- | --- |
| `.pack__push` | `margin-inline-end: auto` | `margin-block-end: auto` | Pushes everything *after* it to the far end (or bottom) |
| `.pack__pull` | `margin-inline-start: auto` | `margin-block-start: auto` | Pulls *itself* and items after it to the far end (or bottom) |
| `.pack__grow` | `flex: 1 1 auto; min-width: 0` | `min-width: auto; min-height: 0` | Takes remaining space without flex blowout |
| `.pack__fixed` | `flex: 0 0 auto` | *(same)* | Neither shrinks nor grows |
| `.pack__full` | `flex-basis: 100%` | *(no-op)* | Forces an item onto its own full line inside `--wrap` |

### Responsive Modifiers

| Class | Effect | Intent |
| --- | --- | --- |
| `.pack--stack-max-{bp}` | Stacks vertically below `{bp}` and clears inline auto margins on `> __push` / `> __pull` | Collapse desktop toolbars or header rows on small screens |
| `.pack--wrap-max-{bp}` | Enables `flex-wrap: wrap` below `{bp}` | Allow wrapping only on smaller viewports |

## Gap

Every `.pack` sets `--ulu-pack-gap` to `get("gap")` (default `units.get("default")`) and applies `gap: var(--ulu-pack-gap)`.

- **Preset modifiers:** `.pack--gap-none`, `.pack--gap-small-x`, `.pack--gap-small`, `.pack--gap-large` (configured via `$config.gaps`; pass an empty map `()` to disable).
- **Inline escape hatch:** override `--ulu-pack-gap` directly when a one-off value is needed: `style="--ulu-pack-gap: 0.35em;"`.
- **Per-child spacing:** compose the standard margin helper classes on individual children.

## Responsive

Responsive modifiers are generated from `$config.responsive-breakpoints` (default `("small",)`), producing `.pack--stack-max-{bp}` and `.pack--wrap-max-{bp}` for each breakpoint name in `breakpoint.$sizes`. Pass an empty list `()` to disable responsive output.

## Nesting

Nested `.pack` containers are isolated from their parents:

- **Gap:** `--ulu-pack-gap` is declared on every `.pack`, so a parent's `--gap-*` modifier or inline `--ulu-pack-gap` never leaks into a nested `.pack`.
- **Equal widths:** `--equal` targets only direct children (`> *`).
- **Stack overrides:** `--stack` child overrides (`__push`, `__pull`, `__grow`) use direct-child selectors (`>`), so a horizontal `.pack` nested inside a `.pack--stack` keeps its own horizontal behavior.

## When to Use Which

| Tool | Responsibility |
| --- | --- |
| **`.pack`** | General-purpose 1D micro layouts, child flex tension (`__push`, `__pull`, `__grow`, `__fixed`, `__full`), gap, and visual alignment |
| **`.graphic-text-group`** | Icon/graphic + text/title lockups in all arrangements |
| **`.rail`** | Opinionated toolbars and title lockups with bottom margin, rules, separators, and horizontal scroll |
| **`.tile-grid` / `.card-grid`** | Homogeneous 2D repeating item grids |
| **`data-grid`** | Macro page and section grids with explicit column spans |
| **Static helpers** | Widths (`width-*`, `max-width-*`), per-item margins (`margin-*`), and outer spacing, composed onto `.pack` or its children |

## Framework Usage

- **Twig / Drupal:** `attributes.addClass(["pack", "pack--justified"])`
- **Vue:** `:class="['pack', { 'pack--stack-max-small': stackOnMobile }]"`
- **React:** `className={ clsx("pack", wrap && "pack--wrap") }`

## Migrating from `.layout-flex*`

The legacy `.layout-flex*` classes have been moved to `deprecated/base-layout-flex`. Unlike `.layout-flex*`, `.pack` includes a default gap and centers items vertically by default. Use the **Idiomatic equivalent** when cleaning up old manual margins, or the **Strict 1:1 visual parity** column to match legacy spacing exactly.

| Legacy class | Idiomatic equivalent | Strict 1:1 visual parity |
| --- | --- | --- |
| `.layout-flex` | `.pack` | `.pack.pack--stretch.pack--gap-none` |
| `.layout-flex-center` | `.pack` | `.pack.pack--gap-none` |
| `.layout-flex-justified` | `.pack.pack--justified` | `.pack.pack--justified.pack--stretch.pack--gap-none` |
| `.layout-flex-center-all` | `.pack.pack--center` | `.pack.pack--center.pack--gap-none` |
| `.layout-flex-justify-end` | `.pack.pack--end` | `.pack.pack--end.pack--stretch.pack--gap-none` |
| `.layout-flex-baseline` | `.pack.pack--baseline` | `.pack.pack--baseline.pack--gap-none` |
| `.layout-flex-end` | `.pack.pack--bottom` | `.pack.pack--bottom.pack--gap-none` |
| `.layout-flex-column` | `.pack.pack--stack` | `.pack.pack--stack.pack--gap-none` |
| `.layout-flex-column-center` | `.pack.pack--stack.pack--center` | `.pack.pack--stack.pack--center.pack--stretch.pack--gap-none` |

