# Layout System Update 2026: Work Plan

> **Status:** Approved for implementation
> **Audience:** Implementing agent/developer
> **Related files (background only):**
> - `plan-for-layout-component-pack-2.md`: component design proposal (this plan supersedes it where the two differ)

---

## 0. Summary

Ulu currently has three ways to build small flexbox layouts. None of them is good for general "micro layouts":

1. Base presets `.layout-flex*` (`lib/scss/base/_layout.scss`): fixed presets that can't be combined, with unclear names.
2. Helper flex utilities `.align-items-*` / `.justify-content-*` (`lib/scss/helpers/_utilities.scss`): long global names that mirror CSS properties.
3. `.rail` (`lib/scss/components/layout/_rail.scss`): good, but built for toolbars and title lockups only.

This update:

- **Adds** a new BEM component, **`pack`**, for general-purpose 1D micro layouts (Part A).
- **Moves** the legacy layout classes into a new opt-in module, **`deprecated/layout-utilities`**, so active projects keep working while the old API is phased out (Part B).
- **Documents** `pack` with colocated prose and demos, and updates the library's own docs/demos to use it (Part C).

### Design principles (from the library author, do not violate)

- **BEM classes only** for the new component. No attribute API and no new global single-purpose utility classes. Reasons: name collisions with other libraries, harder cleanup, and loss of encapsulation.
- **Full words over abbreviations.** No cryptic Tailwind/Bootstrap-style names.
- **Minimal modifier clutter.** Use sensible defaults, intent-based modifiers, and custom properties as escape hatches.
- **Do not modify `.rail`, `data-grid`, or `.graphic-text-group`.**

### Code style (all SCSS)

- Double quotes, semicolons, spaces inside interpolation: `#{ $var }`.
- SassDoc with capitalized types: `{String}`, `{Map}`, `{List}`, `{Boolean}`, `{Number}`, `{Dimension}`.
- Never use `&` for BEM string concatenation (`&__element`, `&--modifier`). Always write `#{ $prefix }__element` / `#{ $prefix }--modifier`. Chaining with `&#{ $prefix }--modifier` is allowed (see `README.dev.md` → SCSS Development Conventions).
- All class names go through `selector.class()`.
- Config option names follow `[subject]-[property]-[direction]`. Modifier-specific options start with the modifier name.

### Workflow note

The library author runs the dev server (`npm run dev`), docs build, and tests manually. **Do not run these.** Hand off for verification and wait for the output.

---

## Part A: New Component `pack`

### A1. Purpose and scope

`pack` is a general-purpose flexbox micro layout for ad-hoc 1D arrangements: on-the-fly toolbars, title + action lockups, inner layouts of callouts/cards, button/tag groups, meta lines, centered empty states, and vertical stacks.

| Tool | Responsibility |
| --- | --- |
| **`.pack`** *(new)* | General-purpose 1D micro layouts, child flex tension (`__push`, `__pull`, `__grow`, `__fixed`, `__full`), gap, and visual alignment |
| **`.graphic-text-group`** | Icon/graphic + text/title lockups in all arrangements |
| **`.rail`** | Opinionated toolbars and title lockups with bottom margin, rules, separators, and horizontal scroll *(unchanged)* |
| **`.tile-grid` / `.card-grid`** | Homogeneous 2D repeating item grids |
| **`data-grid`** | Macro page and section grids with explicit column spans |
| **Static helpers** | Widths (`width-*`, `max-width-*`), per-item margins (`margin-*`), and outer spacing, composed onto `.pack` or its children |

**Out of scope for `.pack`:** 2D grids, per-item gap/margin classes (use margin helpers), widths, visual chrome (borders, dividers, padding, default outer margin), and full responsive matrices.

### A2. Files and exports

| Action | File |
| --- | --- |
| Create | `lib/scss/components/layout/_pack.scss` |
| Create | `lib/scss/components/layout/_pack.md` (prose, see Part C) |
| Create | `lib/scss/components/layout/_pack.demo.html` (demos, see Part C) |
| Edit | `lib/scss/components/layout/_index.scss`: add `@forward "pack" as pack-*;` and `@use "pack";` (keep alphabetical order, between `panel` and `rail`) |
| Edit | `lib/scss/components/_index.scss`: add `"pack"` to `$all-includes` (alphabetical position) and the matching `@if (list.index($includes, "pack")) { @include layout.pack-styles; }` block, following the existing pattern |

Public API (generated automatically by the forwarding chain):

- `ulu.component-pack-set($changes)`
- `ulu.component-pack-get($name)`
- `ulu.component-pack-styles()`

Module dependencies: `../../utils`, `../../units`, `../../breakpoint`, `../../selector`.

Module file header SassDoc:

```scss
////
/// @group pack
/// General-purpose flexbox micro layout for small 1D arrangements (toolbars, title + action lockups, button groups, meta lines, centered states, and vertical stacks) with RTL-safe visual alignment, child tension elements, and gap control.
////
```

### A3. Mental model

`.pack` doesn't mirror raw flexbox axes, because `align-items` and `justify-content` swap meaning when `flex-direction` changes. It uses two concepts instead.

1. **Visual, direction-independent, RTL-safe container alignment**
   - `--top` / `--bottom` **always** mean vertical alignment, in a row or a `--stack`.
   - `--start` / `--end` **always** mean inline (horizontal) alignment. They use logical flex values, so layouts flip automatically under `dir="rtl"`.
   - `--center` centers on both axes. `--justified` spreads items apart (matches `rail--justified`).
   - The SCSS handles the axis swap so authors don't have to.
2. **Child tension (direct BEM elements, no base `__item` class needed)**
   - Children declare how they behave: `__push`, `__pull`, `__grow`, `__fixed`, `__full`. This keeps parent modifiers few and supports multi-group toolbars and bottom-pinned footers without wrapper divs.

### A4. Specificity and output order (critical)

- Every container modifier must stay at **`(0, 1, 0)` specificity**. Compound state checks use `:where()` so they add no specificity.
- Later rules win at equal specificity, so **output order is part of the API**. This lets later modifiers, responsive modifiers, and the Helpers layer override cleanly without `!important`.
- Child overrides inside a stack use direct-child selectors (`#{ $prefix }--stack > #{ $prefix }__push`). These are `(0, 2, 0)`, which is intentional, and never reach nested packs.

**Required output order in `styles()`:**

1. Base block
2. Flow modifiers: `--wrap`, `--stack`, `--equal`
3. Distribution modifiers: `--justified`, `--center`
4. Visual alignment modifiers: `--baseline`, `--stretch`, then the row-mode and stack-mode `--top` / `--bottom` / `--start` / `--end` rules
5. Gap modifiers: `--gap-{ name }`
6. Child elements: `__push`, `__pull`, `__grow`, `__fixed`, `__full`
7. Stack-mode child overrides: `--stack > __*`
8. Responsive modifiers: `--stack-max-{ bp }`, `--wrap-max-{ bp }` (**last**)

### A5. Selector and CSS specification

All selectors use `$prefix: selector.class("pack");`.

#### A5.1 Base block

```scss
#{ $prefix } {
  --ulu-pack-gap: #{ get("gap") };
  display: flex;
  flex-direction: row;
  align-items: center;
  flex-wrap: nowrap;
  gap: var(--ulu-pack-gap);
}
```

- **Defaults:** a row, vertically centered, not wrapping, with the default gap. The bare `.pack` covers the most common case (formerly `.layout-flex-center` plus manual margins).
- **Nesting safety:** declaring `--ulu-pack-gap` on every `.pack` means a parent's `--gap-*` modifier or inline `style="--ulu-pack-gap: …"` never leaks into a nested `.pack`.

#### A5.2 Flow modifiers

| Selector | CSS | Intent |
| --- | --- | --- |
| `--wrap` | `flex-wrap: wrap;` | Wrapping rows of tags, chips, buttons |
| `--stack` | `flex-direction: column; align-items: stretch;` | Vertical stack. Resets the cross axis to `stretch` |
| `--equal` | `> * { flex: 1 1 0; min-width: 0; }` | Equal-width direct children (action pairs, stat strips). `>` prevents leaks into nested packs |

#### A5.3 Distribution modifiers

| Selector | CSS | Intent |
| --- | --- | --- |
| `--justified` | `justify-content: space-between;` | Spreads first and last items apart (matches `rail--justified`) |
| `--center` | `justify-content: center; align-items: center;` | Centers on both axes (rows and stacks) |

#### A5.4 Visual alignment modifiers (output after `--stack` and `--center`)

```scss
// Shared (same meaning in row and stack)
#{ $prefix }--baseline { align-items: baseline; }
#{ $prefix }--stretch  { align-items: stretch; }

// Row mode (default)
#{ $prefix }--top:where(:not(#{ $prefix }--stack))    { align-items: flex-start; }
#{ $prefix }--bottom:where(:not(#{ $prefix }--stack)) { align-items: flex-end; }
#{ $prefix }--start:where(:not(#{ $prefix }--stack))  { justify-content: flex-start; }
#{ $prefix }--end:where(:not(#{ $prefix }--stack))    { justify-content: flex-end; }

// Stack mode (the SCSS absorbs the flexbox axis swap)
#{ $prefix }--stack:where(#{ $prefix }--top)    { justify-content: flex-start; }
#{ $prefix }--stack:where(#{ $prefix }--bottom) { justify-content: flex-end; }
#{ $prefix }--stack:where(#{ $prefix }--start)  { align-items: flex-start; }
#{ $prefix }--stack:where(#{ $prefix }--end)    { align-items: flex-end; }
```

Expected combinations (also used as verification cases):

- `.pack.pack--stack.pack--center.pack--top` → centered horizontally (`align-items: center` from `--center`) and pinned to the top (`justify-content: flex-start`).
- `.pack.pack--stack.pack--end` → children aligned to the inline end, vertical flow unchanged.
- `.pack.pack--center.pack--top` (row) → centered horizontally, pinned to the top.

> [!NOTE]
> `:where(:not(...))` and the compound `:where(...)` forms must still be produced through `$prefix`, so `selector.set-class-overrides()` renames them as well.

#### A5.5 Gap modifiers

Generated from `get("gaps")`:

```scss
@each $name, $value in get("gaps") {
  #{ $prefix }--gap-#{ $name } {
    --ulu-pack-gap: #{ $value };
  }
}
```

- **Inline escape hatch:** `style="--ulu-pack-gap: 0.35em"`.
- **Per-child spacing:** use the existing margin helpers on the child. `pack` has no per-item gap classes.

#### A5.6 Child elements (tension and sizing)

Direct BEM elements. No base `__item` class is needed.

| Selector | Row CSS (default) | Stack override (`#{ $prefix }--stack > …`) | Intent |
| --- | --- | --- | --- |
| `__push` | `margin-inline-end: auto;` | `margin-inline-end: 0; margin-block-end: auto;` | Pushes everything *after* it to the far end (or bottom) |
| `__pull` | `margin-inline-start: auto;` | `margin-inline-start: 0; margin-block-start: auto;` | Pulls *itself* and the items after it to the far end (or bottom) |
| `__grow` | `flex: 1 1 auto; min-width: 0;` | `min-width: auto; min-height: 0;` | Takes the remaining space without flex blowout |
| `__fixed` | `flex: 0 0 auto;` | *(same)* | Neither shrinks nor grows |
| `__full` | `flex-basis: 100%;` | *(no-op)* | Forces the item onto its own full line inside `--wrap` |

Stack overrides use direct-child `>` selectors, so a nested horizontal `.pack` inside a `.pack--stack` keeps its own horizontal push/pull behavior.

#### A5.7 Responsive modifiers (output last)

Generated from `get("responsive-breakpoints")`. Names follow the existing `hidden-max-{ bp }` helper.

```scss
@each $breakpoint in get("responsive-breakpoints") {
  @include breakpoint.max($breakpoint) {
    #{ $prefix }--stack-max-#{ $breakpoint } {
      flex-direction: column;
      align-items: stretch;
      justify-content: flex-start;

      > #{ $prefix }__push {
        margin-inline-end: 0;
      }
      > #{ $prefix }__pull {
        margin-inline-start: 0;
      }
    }
    #{ $prefix }--wrap-max-#{ $breakpoint } {
      flex-wrap: wrap;
    }
  }
}
```

- Clearing the inline auto margins on `> __push` / `> __pull` makes desktop toolbars collapse into a clean, full-width stack on small screens.
- Responsive support is intentionally limited to **stack** and **wrap**. Do not add other responsive modifiers.

### A6. Configuration (`$config`)

```scss
/// Module Settings
/// @type Map
/// @prop {Dimension} gap [units.get("default")] Default gap between items (set as --ulu-pack-gap on every pack)
/// @prop {Map} gaps Map of gap modifier names to values, outputs .pack--gap-{name} (pass an empty map to disable)
/// @prop {List} responsive-breakpoints [("small",)] Breakpoint names (from breakpoint.$sizes) to output --stack-max-{name} and --wrap-max-{name} for (pass an empty list to disable)

$config: (
  "gap": units.get("default"),
  "gaps": (
    "none": 0,
    "small-x": units.get("small-x"),
    "small": units.get("small"),
    "large": units.get("large")
  ),
  "responsive-breakpoints": ("small",)
) !default;
```

- Include the standard `set($changes)` mixin and `get($name)` function (`utils.require-map-get($config, $name, "pack [config]")`), with SassDoc examples using `ulu.component-pack-set(( "gap" : 1em ));`.
- Write `responsive-breakpoints` as a one-item list (`("small",)`) so Sass treats it as a list, not a string.
- Validate each breakpoint name against `breakpoint.$sizes`, using the existing breakpoint helpers, which already error on unknown names.
- `gap` uses the shared `units` scale so it matches margin/padding helpers. Projects can override it (e.g. `1em`).

### A7. Reference markup patterns

These patterns drive the demos (Part C) and verification:

```html
<!-- 1. On-the-fly toolbar (left controls, status, right actions) -->
<div class="pack pack--wrap-max-small">
  <button>Filter</button>
  <button class="pack__push">Sort</button>
  <span class="pack__fixed">42 results</span>
  <button class="pack__pull">Export</button>
  <button>New Item</button>
</div>

<!-- 2. Title + multiple actions (no extra wrapper) -->
<div class="pack pack--baseline">
  <h2 class="pack__push">Recent Activity</h2>
  <a href="/archive">Archive</a>
  <a href="/all">View all</a>
</div>

<!-- 3. Callout inner layout (header + body + bottom-pinned footer) -->
<div class="callout pack pack--stack">
  <div class="pack pack--top">
    <h3 class="pack__push">Annual Report</h3>
    <span class="badge pack__fixed">2026</span>
  </div>
  <p>Key findings from this year's review.</p>
  <div class="pack pack--end pack__pull">
    <a href="/report">Read report</a>
  </div>
</div>

<!-- 4. Wrapping row of tags/buttons -->
<div class="pack pack--wrap pack--gap-small">
  <button>Design</button>
  <button>Frontend</button>
  <button>Accessibility</button>
</div>

<!-- 5. Centered empty state -->
<div class="pack pack--center" style="min-height: 12rem;">
  <p>No results found.</p>
</div>

<!-- 6. Search input + fixed submit button, wraps on small screens -->
<div class="pack pack--wrap-max-small">
  <input type="search" class="pack__grow" aria-label="Search">
  <button class="pack__fixed">Search</button>
</div>

<!-- 7. Header row → vertical stack below small -->
<div class="pack pack--justified pack--stack-max-small">
  <h2>Billing Settings</h2>
  <button>Update Payment</button>
</div>

<!-- 8. Equal-width action pair -->
<div class="pack pack--equal pack--gap-small">
  <button>Cancel</button>
  <button>Confirm</button>
</div>

<!-- 9. Nested: justified row with a small-gap button group at the end -->
<div class="pack pack--justified pack--wrap-max-small">
  <h2>Project Files</h2>
  <div class="pack pack--gap-small">
    <button>Upload</button>
    <button>New Folder</button>
  </div>
</div>
```

### A8. Legacy `.layout-flex*` → `pack` mapping

The legacy classes had **no gap**, and bare `.layout-flex` used the browser default `align-items: stretch`. When cleaning up old manual margins, use the idiomatic version. For strict 1:1 visual parity, use the right-hand column.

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

Legacy helper flex utilities → `pack` (when used on a flex container):

| Legacy helper | `pack` equivalent |
| --- | --- |
| `.justify-content-start` | `.pack--start` |
| `.justify-content-center` | `.pack--center` (or keep the helper, see B3) |
| `.justify-content-end` | `.pack--end` |
| `.justify-content-space-between` | `.pack--justified` |
| `.align-items-start` | `.pack--top` |
| `.align-items-center` | default `.pack` |
| `.align-items-end` | `.pack--bottom` |
| `.flex-wrap` (container) | `.pack--wrap` |
| `.flex-grow` (child) | `.pack__grow` |
| `.flex-basis-full` (child) | `.pack__full` |
| `.margin-left-auto` (push child) | `.pack__pull` |

---

## Part B: Deprecated Module `deprecated/layout-utilities`

### B1. Goal

Move the legacy layout classes out of `base` and `helpers` into one clearly named, opt-in module. Projects that still use the old classes can keep them with a single setting, which makes room to improve the main modules.

### B2. Files and API

| Action | File |
| --- | --- |
| Create | `lib/scss/deprecated/_index.scss`: forwards `@forward "layout-utilities" as layout-utilities-*;` (structure ready for future deprecated modules) |
| Create | `lib/scss/deprecated/_layout-utilities.scss` |
| Create | `lib/scss/deprecated/_layout-utilities.md`: prose with the migration tables from A8 and how to enable the module |
| Edit | `lib/scss/_index.scss`: add `@forward "deprecated" as deprecated-*;` |
| Edit | `lib/scss/base/_layout.scss`: remove the inline `.layout-flex*` rules; when the existing `"layout-flex"` config option is `true`, call `layout-utilities.layout-flex-styles()` instead (same output position in the Base layer) |
| Edit | `lib/scss/helpers/_utilities.scss`: add a standard `$config` / `set()` / `get()` with a `"legacy-flex-alignment"` option (default `true` in Phase 1). Remove the inline `.align-items-*` / `.justify-content-*` rules and call `layout-utilities.flex-alignment-styles()` when enabled (same output position in the Helpers layer) |

Public API (via forwarding): `ulu.deprecated-layout-utilities-set()`, `-get()`, `-styles()`, `-layout-flex-styles()`, `-flex-alignment-styles()`.

`_layout-utilities.scss` contents:

```scss
////
/// @group layout-utilities
/// Deprecated layout classes (.layout-flex*, .align-items-*, .justify-content-*) kept for backwards compatibility. Use the pack component instead. This module will be removed in a future version.
////

/// Module Settings
/// @type Map
/// @prop {Boolean} warn [false] Emit a Sass @warn when deprecated styles are output (Phase 1 default false, Phase 2 default true)

$config: (
  "warn": false
) !default;

// set() / get() following module conventions

/// Outputs legacy .layout-flex* classes (formerly in base/layout)
@mixin layout-flex-styles { ... }

/// Outputs legacy .align-items-* and .justify-content-* classes (formerly in helpers/utilities)
@mixin flex-alignment-styles { ... }

/// Outputs all deprecated layout utilities (for projects that disable them in base/helpers and include them manually)
@mixin styles { @include layout-flex-styles; @include flex-alignment-styles; }
```

Requirements:

- **Output must be byte-for-byte equivalent** to the current classes: same selectors (via `selector.class("layout-flex")`, etc.) and same declarations. Move the code; don't rewrite it.
- **Cascade position must be preserved.** `.layout-flex*` stays in the Base layer, and the alignment helpers stay in the Helpers layer. That's why `base/_layout` and `helpers/_utilities` delegate to the deprecated mixins rather than the module outputting everything in one place.
- When `get("warn")` is true, each mixin emits one `@warn` naming the deprecated classes and pointing to `pack`, e.g. `"ULU: .layout-flex* classes are deprecated, use the pack component (ulu.component-pack-styles). See deprecated/layout-utilities docs for migration."`.
- Mark the delegating config options with `@deprecated` SassDoc notes.

### B3. Helper utilities scope

Global flex helpers that **only make sense on a flex container**, and that `pack` fully replaces, move to the deprecated module:

- `.align-items-{ start | center | end }`
- `.justify-content-{ start | center | end | space-between }`

Helpers that **stay in `helpers/utilities` unchanged** (useful on any flex/grid item or container, including rail, `data-grid` items, and third-party markup):

- `.align-self-*`, `.flex-grow`, `.flex-shrink`, `.flex-wrap`, `.flex-basis-full`
- `.display-flex`, `.display-inline-flex` (in `helpers/display`)

> [!IMPORTANT]
> **Confirm with the library author before implementing B3.** An earlier discussion proposed shorter global helper names (e.g. `align-center`, `justify-between`). That was dropped after the BEM-only decision for `pack`, since new global names bring the same collision and encapsulation problems. This plan therefore adds **no new helper names**. It only moves container alignment helpers to the deprecated module.

---

## Part C: Documentation and Demos

The docs site (Eleventy, `site/`) generates SCSS pages automatically from SassDoc plus colocated `.md` / `.demo.html` files (see `README.dev.md` → Colocated HTML Demos / Colocated Prose). **Do not edit `docs/`** (build output) or the generated `site/pages/scss/**` pages.

### C1. `lib/scss/components/layout/_pack.md`

Frontmatter `intro` (one sentence, matching the SassDoc group description). Body sections:

1. **Overview:** what `pack` is for, and the defaults (row, vertically centered, no wrap, default gap).
2. **Mental model:** visual alignment (`--top` / `--bottom` always vertical, `--start` / `--end` always inline and RTL-safe, `--center`, `--justified`) and child tension elements. Include a short modifier reference table (class → effect → intent) for container modifiers, child elements, and responsive modifiers.
3. **Gap:** the default, `--gap-*` modifiers, the inline `--ulu-pack-gap` escape hatch, and margin helpers for per-child spacing.
4. **Responsive:** `--stack-max-{ bp }` / `--wrap-max-{ bp }`, and the `responsive-breakpoints` config.
5. **Nesting:** gap, `--equal`, and stack overrides never leak into nested packs.
6. **When to use which:** the scope table from A1 (`pack` vs `graphic-text-group` vs `rail` vs grids vs `data-grid`).
7. **Framework usage:** short snippets showing composition:
   - Twig/Drupal: `attributes.addClass(["pack", "pack--justified"])`
   - Vue: `:class="['pack', { 'pack--stack-max-small': stackOnMobile }]"`
   - React: `className={ clsx("pack", wrap && "pack--wrap") }`
8. **Migrating from `.layout-flex*`:** link to the deprecated module docs and include the A8 table.

### C2. `lib/scss/components/layout/_pack.demo.html`

Use `<!-- @ulu-demo title / description -->` blocks. Keep demos short and high quality. Use `wrapperClass` for any documentation-only styling (e.g. outlined children so the layout is visible).

Demos (one each):

1. **Basic pack:** bare `.pack` (icon/badge + text), showing the defaults.
2. **Title + actions:** pattern 2 (`--baseline`, `__push`).
3. **Toolbar with push and pull:** pattern 1.
4. **Wrapping group + gap modifiers:** pattern 4, plus a compact comparison of `--gap-none`, `--gap-small-x`, `--gap-small`, default, `--gap-large`, and an inline `--ulu-pack-gap` example.
5. **Stack + visual alignment:** `--stack` with `--start`, `--center`, `--end`, and `--stack.--center.--top` inside fixed-height boxes, to show that the direction-independent naming works.
6. **Row alignment:** `--top`, `--bottom`, `--center`, `--end`, `--justified` with items of different heights.
7. **Callout inner layout:** pattern 3 (bottom-pinned footer via `__pull` in a stack).
8. **Grow and fixed:** pattern 6 (search input + button).
9. **Equal widths:** pattern 8.
10. **Responsive:** patterns 7 and 9 (`--stack-max-small`, `--wrap-max-small`). The description should tell readers to resize the viewport.
11. **RTL:** pattern 1 or 2 inside `dir="rtl"`, to show the automatic flip.

### C3. Update existing docs and demos that use legacy classes

Replace legacy classes with `pack` so the library's own docs model the new API. Use the idiomatic mapping, and check visual parity in each demo (add `--gap-none` or adjust margins where needed).

| File | Change |
| --- | --- |
| `lib/scss/base/_layout.md` | Remove `.layout-flex*` from the overview. Add a deprecation note pointing to `pack` and `deprecated/layout-utilities` |
| `lib/scss/base/_layout.demo.html` | Remove the `.layout-flex*` demo, or replace it with a short deprecation note demo linking to `pack` |
| `lib/scss/helpers/_utilities.md` | Remove `.align-items-*` / `.justify-content-*` from the table. Add a deprecation note |
| `lib/scss/helpers/_utilities.demo.html` | Remove/replace demos for the moved helpers |
| `lib/scss/helpers/_layout.md` | Update the sentence that references `.layout-flex*` |
| `lib/scss/helpers/_display.demo.html` | Replace legacy classes |
| `lib/scss/base/_keyframes.demo.html` | Replace legacy classes |
| `lib/scss/components/editorial/_callout.demo.html` | Replace legacy classes |
| `lib/scss/components/editorial/_rule-inline.demo.html` | Replace legacy classes |
| `lib/scss/components/lists/_data-list.demo.html` | Replace legacy classes |
| `lib/scss/components/layout/_rail.md` | Add a one-line "see also `pack` for general-purpose micro layouts" (no rail code changes) |
| `site/pages/index.md` | Replace legacy classes (hand-written page) |
| `site/pages/javascript/ui/proxy-click.md` | Replace legacy classes |
| `site/pages/javascript/ui/grid.md` | Replace legacy classes |

Before finishing, search the repo again (excluding `docs/`, `dist/`, `node_modules/`, `reference/`, and generated `site/pages/scss/**`) for `layout-flex`, `align-items-(start|center|end)`, and `justify-content-(start|center|end|space-between)`, and resolve anything left. Also check `site/src` templates/layouts in case the docs theme uses these classes. If it does, migrate them too, or keep the deprecated module enabled for the docs build and note it.

### C4. Changelog

Add an entry to `CHANGELOG.md` under the next version, following the existing format:

```md
- `scss > components > layout > pack` **New**
  - New general-purpose flexbox micro layout component (`.pack`) with RTL-safe visual alignment (`--top`, `--bottom`, `--start`, `--end`, `--center`, `--justified`, `--baseline`, `--stretch`), flow modifiers (`--wrap`, `--stack`, `--equal`), gap modifiers (`--gap-*`, `--ulu-pack-gap`), child tension elements (`__push`, `__pull`, `__grow`, `__fixed`, `__full`), and responsive `--stack-max-{bp}` / `--wrap-max-{bp}`
- `scss > deprecated > layout-utilities` **New / Deprecation**
  - `.layout-flex*` (base/layout) and `.align-items-*` / `.justify-content-*` (helpers/utilities) moved to the new `deprecated/layout-utilities` module. Still output by default in this release; will be disabled by default in a future release. Migrate to `.pack` (see migration table in docs)
  - New `helpers/utilities` config option `"legacy-flex-alignment"`
  - Search pattern to find legacy usage: `layout-flex|align-items-(start|center|end)|justify-content-(start|center|end|space-between)`
```

---

## Part D: Release Phases

| Phase | Release | Changes |
| --- | --- | --- |
| **1** | Next minor (this work) | Ship `pack`. Create `deprecated/layout-utilities`. Legacy classes **still output by default** (`base-layout` `"layout-flex": true`, `helper-utilities` `"legacy-flex-alignment": true`, deprecated `"warn": false`). Docs show `pack` everywhere and mark legacy classes as deprecated |
| **2** | Next major (breaking) | Flip defaults: `"layout-flex": false`, `"legacy-flex-alignment": false`, `"warn": true`. Projects re-enable with one setting each, or call `ulu.deprecated-layout-utilities-styles()` manually. Changelog marks this as **Breaking** |
| **3** | Later major | Remove `deprecated/layout-utilities` and the delegating config options |

Projects that want to opt out early (Phase 1) can set both options to `false` today.

---

## Part E: Implementation Checklist

1. **`_pack.scss`**: config, `set()`, `get()`, `styles()` in the exact output order from A4, all selectors through `$prefix`, full SassDoc (group header, `$config` props, mixin/function docs with `@example scss`).
2. **Wire `pack`** into `components/layout/_index.scss` and `components/_index.scss` (`$all-includes` plus the `styles()` branch).
3. **Create `deprecated/`** (`_index.scss`, `_layout-utilities.scss`, `_layout-utilities.md`) and forward it from `lib/scss/_index.scss`.
4. **Delegate** `base/_layout.scss` and `helpers/_utilities.scss` to the deprecated mixins, keeping output and cascade position identical. *(Confirm B3 with the library author first.)*
5. **Docs:** `_pack.md`, `_pack.demo.html`, and the C3 updates.
6. **Changelog** entry (C4).
7. **Hand off for verification** (the library author runs builds/dev server/tests). Verification checklist:
   - Compiles with **zero Sass warnings** at default settings (Phase 1, `warn: false`).
   - **Compiled CSS for legacy classes is unchanged** compared with the previous build (diff the `.layout-flex*`, `.align-items-*`, `.justify-content-*` rules and their position in the output).
   - `selector.set-class-overrides(( "pack" : "cluster" ))` renames the block, every `--*` modifier, every `__*` element, the `:where()` compound selectors, and the responsive rules.
   - A global `selector` prefix applies to every `pack` selector.
   - Axis translation and specificity:
     - `.pack.pack--top` vs `.pack.pack--stack.pack--top`
     - `.pack.pack--end` vs `.pack.pack--stack.pack--end`
     - `.pack.pack--stack.pack--center.pack--top` (horizontally centered, top-pinned)
     - `.pack.pack--end.pack--stack-max-small` collapses to a full-width stack below `small`
     - Helper classes (`.margin-*`, etc.) override `pack` rules without specificity conflicts
   - Nesting isolation:
     - `.pack--gap-large` containing a nested `.pack` doesn't leak its gap
     - `.pack--equal` containing a nested `.pack` doesn't force equal widths on grandchildren
     - `.pack--stack` containing a nested horizontal `.pack` with `__push` / `__pull` leaves the inner horizontal behavior alone
   - RTL: `--start` / `--end` / `__push` / `__pull` flip under `dir="rtl"`.
   - Config: `"gaps": ()` and `"responsive-breakpoints": ()` produce no gap/responsive output and no errors. An unknown breakpoint name errors clearly.
   - All demos render correctly on the docs site, and legacy-class replacements in existing demos look the same as before.

