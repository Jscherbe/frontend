# Component Implementation Plan: `pack` (Micro Layout)

## 1. Purpose & Scope

Build a new, general-purpose flexbox micro-layout component named **`pack`** in `lib/scss/components/layout/`. It replaces the deprecated base `.layout-flex*` presets and reduces reliance on verbose flex helper utilities for everyday 1D UI arrangements (icon + label, title + action, button/tag rows, vertical stacks, media + text, centered states, and meta lines).

### Scope Boundaries

* **In scope:** 1D flexbox lockups, spacing (`gap`), main/cross-axis alignment, wrapping, inline-flex, equal-width flex items, direction reversal, child flex behaviors (`grow`, `fixed`, `pull`, `full`), and targeted responsive stacking/wrapping.
* **Out of scope:**
* **Page grids / macro layouts:** Handled by `data-grid`.
* **2D repeating grids / cards:** Handled by `tile` and `tile-grid`.
* **Opinionated toolbars / title lockups with rules, bottom margin, or scroll:** Handled by `rail` (leave `rail` untouched).
* **Widths, max-widths, outer margins, borders, dividers, or visual chrome:** Composed onto `.pack` or its children using Ulu's existing utility classes (`width-*`, `max-width-*`, `margin-*`, etc.).





---

## 2. File Placement, Exports & Coding Standards

Follow standard Ulu component module conventions:

* **Source file:** `lib/scss/components/layout/_pack.scss`
* **Forwarding / Public API:** Forward through the library's component index so consumers can call:
* `ulu.component-pack-set($changes)`
* `ulu.component-pack-get($name)`
* `ulu.component-pack-styles()`


* **Selector abstraction:** All selectors must be generated via `selector.class("pack")` (e.g., `$prefix: selector.class("pack");`) so global prefixes and `selector.set-class-overrides()` work automatically.
* **Formatting & SassDoc:**
* Double quotes, semicolons, spaces inside interpolations (`#{ $var }`).
* SassDoc comments with capitalized types (`{String}`, `{Map}`, `{Boolean}`).
* Custom properties prefixed with `--ulu-pack-*`.


* **Dependencies:** Use core `_units.scss` (`units.get(...)`), `_breakpoint.scss` (`breakpoint.max(...)`), `_selector.scss`, and `_utils.scss` (`utils.require-map-get(...)`).



---

## 3. Naming & Alignment Model

* **Block name:** `.pack` (4 characters; keeps BEM class lists short while remaining a full English word).
* **Item elements (no base `__item` class required):** Use direct BEM elements (`.pack__grow`, `.pack__fixed`, `.pack__pull`, `.pack__full`) instead of `.pack__item--*`. Children do not need a base class on every item.
* **Alignment convention:**
* **Main axis** uses intent/standard flex terms: `--justified`, `--end`, `--center` (both axes).
* **Cross axis** uses `--baseline`, `--stretch`, and explicit `--align-start`, `--align-center`, `--align-end`.
* *Why:* Developers already map `align-*` to the CSS cross-axis (`align-items` / `align-self`), avoiding any ambiguity when `--stack` rotates the axes, while keeping `--end` and `--justified` concise and consistent with `rail--justified` and existing `justify-content-end` usage.





---

## 4. Selector & CSS Specification

**Cascade order matters.** Emit rules in the exact group order below so modifier combinations (e.g., `--stack` + `--align-center`, `--center` + `--align-start`, `--stack` + `--reverse`, `--justified` + `--stack-max-small`) resolve without specificity hacks.

### 4.1 Base Block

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

* **Nesting safety:** Resetting `--ulu-pack-gap` on the base block ensures a parent's `--gap-*` modifier or inline `style="--ulu-pack-gap: ..."` never leaks into a nested `.pack`. Inline styles and modifiers on the child override it normally.

### 4.2 Flow, Display & Sizing Modifiers

| Selector | CSS | Notes |
| --- | --- | --- |
| `--inline` | `display: inline-flex;` | For icon + label inside `<button>`, `<a>`, badges, inline meta |
| `--wrap` | `flex-wrap: wrap;` | Wrapping rows of tags, pills, buttons |
| `--stack` | `flex-direction: column; align-items: stretch;` | Resets cross-axis to `stretch` so stacked blocks fill width naturally |
| `--reverse` | `flex-direction: row-reverse;` | Visual reversal preserving logical DOM order |
| `--stack#{ $prefix }--reverse` | `flex-direction: column-reverse;` | Compound rule so `--stack` + `--reverse` works cleanly |
| `--equal` | `> * { flex: 1 1 0; min-width: 0; }` | Direct-child `>` only so nested `.pack` children are unaffected |

### 4.3 Main-Axis Distribution Modifiers

| Selector | CSS | Notes |
| --- | --- | --- |
| `--justified` | `justify-content: space-between;` | Matches `rail--justified`

 |
| `--end` | `justify-content: flex-end;` | Pushes items to main-axis end |
| `--center` | `justify-content: center; align-items: center;` | Centers on both axes (works in rows and stacks) |

### 4.4 Cross-Axis Alignment Modifiers *(must be emitted AFTER `--stack` and `--center`)*

| Selector | CSS | Notes |
| --- | --- | --- |
| `--baseline` | `align-items: baseline;` | Text baseline lockups; matches `rail--baseline`

 |
| `--stretch` | `align-items: stretch;` | Equal cross-axis height in a row |
| `--align-start` | `align-items: flex-start;` | Top in row, left in stack (ideal for media + multi-line text) |
| `--align-center` | `align-items: center;` | Cross-axis center only (e.g. horizontal centering inside `--stack`) |
| `--align-end` | `align-items: flex-end;` | Bottom in row, right in stack |

### 4.5 Gap Modifiers

Generated dynamically by iterating over `get("gaps")`:

```scss
@each $name, $value in get("gaps") {
  #{ $prefix }--gap-#{ $name } {
    --ulu-pack-gap: #{ $value };
  }
}

```

Default generated classes: `--gap-none` (`0`), `--gap-small-x` (`0.5rem`), `--gap-small` (`0.75rem`), `--gap-large` (`2rem`). Inline escape hatch: `style="--ulu-pack-gap: 0.35em"`.

### 4.6 Item Elements

| Selector | CSS | Notes |
| --- | --- | --- |
| `__grow` | `flex: 1 1 auto; min-width: 0;` | Takes remaining space; `min-width: 0` prevents flex blowout on long text/code |
| `__fixed` | `flex: 0 0 auto;` | Prevents shrinking or growing (icons, avatars, thumbnails, buttons) |
| `__pull` | `margin-inline-start: auto;` | Pushes item (and trailing siblings) to main-axis end; matches `rail__item--pull`

 |
| `__full` | `flex-basis: 100%;` | Forces item onto its own full line inside `--wrap` |

**Stack-aware `__pull` override (direct child `>` only):**

```scss
#{ $prefix }--stack > #{ $prefix }__pull {
  margin-inline-start: 0;
  margin-block-start: auto;
}

```

**Opt-in per-item self-alignment** (emitted only when `get("enable-item-align")` is `true`):

* `__align-start` (`align-self: flex-start;`)
* `__align-center` (`align-self: center;`)
* `__align-end` (`align-self: flex-end;`)
* `__align-stretch` (`align-self: stretch;`)

### 4.7 Responsive Modifiers *(must be emitted LAST)*

Generated dynamically from `get("responsive-breakpoints")`, following Ulu's `hidden-max-{bp}` naming precedent:

```scss
@each $bp in get("responsive-breakpoints") {
  @include breakpoint.max($bp) {
    #{ $prefix }--stack-max-#{ $bp } {
      flex-direction: column;
      align-items: stretch;

      &#{ $prefix }--reverse {
        flex-direction: column-reverse;
      }

      > #{ $prefix }__pull {
        margin-inline-start: 0;
      }
    }

    #{ $prefix }--wrap-max-#{ $bp } {
      flex-wrap: wrap;
    }
  }
}

```

* *Note on `> __pull` inside `--stack-max-{bp}`:* Clearing `margin-inline-start: 0` prevents a pulled row item from staying stuck to the right edge when the row collapses into a vertical stack.

---

## 5. Configuration Map (`$config`)

```scss
$config: (
  "gap": units.get("default"),
  "gaps": (
    "none": 0,
    "small-x": units.get("small-x"),
    "small": units.get("small"),
    "large": units.get("large")
  ),
  "responsive-breakpoints": ("small"),
  "enable-item-align": false
) !default;

```

* **`gap`:** Defaults to `units.get("default")` (`1rem`) for strict consistency with Ulu's spacing scale. Projects that want font-relative spacing (like `rail`'s `1em`) can override it via `ulu.component-pack-set(("gap": 1em))`.


* **`gaps`:** Map of suffix → value. Setting to `()` disables gap modifiers if a project relies solely on `--ulu-pack-gap`.
* **`responsive-breakpoints`:** Defaults to `("small")` to keep CSS lean. Projects can add `"medium"` or `"large"`, or set to `()` to disable responsive modifiers.
* **`enable-item-align`:** Defaults to `false` since per-item `align-self` is rarely needed.

---

## 6. Reference Markup Patterns (for Docs / Storybook / Tests)

```html
<!-- 1. Inline icon + text inside button/link -->
<a href="/doc.pdf" class="pack pack--inline pack--gap-small-x">
  <svg class="pack__fixed" aria-hidden="true">...</svg>
  <span>Download PDF</span>
</a>

<!-- 2. Title on left, action on right -->
<div class="pack pack--justified">
  <h2>Recent Activity</h2>
  <a href="/activity">View all</a>
</div>

<!-- 3. Wrapping row of tags/buttons -->
<div class="pack pack--wrap pack--gap-small">
  <button>Design</button>
  <button>Frontend</button>
  <button>Accessibility</button>
</div>

<!-- 4. Centered empty state -->
<div class="pack pack--center" style="min-height: 12rem;">
  <p>No results found.</p>
</div>

<!-- 5. Vertical stack -->
<div class="pack pack--stack">
  <h3>Heading</h3>
  <p>Supporting copy.</p>
  <a href="#">Read more</a>
</div>

<!-- 6. Baseline-aligned meta line -->
<div class="pack pack--baseline pack--gap-small">
  <strong>Published</strong>
  <time datetime="2026-12-08">December 8, 2026</time>
</div>

<!-- 7. End-aligned actions -->
<div class="pack pack--end pack--gap-small">
  <button>Cancel</button>
  <button>Save</button>
</div>

<!-- 8. Media + text (fixed media, growing text, top-aligned) -->
<div class="pack pack--align-start">
  <img class="pack__fixed" src="thumb.jpg" width="80" height="80" alt="">
  <div class="pack__grow">
    <h3>Article Title</h3>
    <p>Multi-line summary that wraps safely.</p>
  </div>
</div>

<!-- 9. Responsive row -> stack below small -->
<div class="pack pack--justified pack--stack-max-small">
  <h2>Billing Settings</h2>
  <button>Update Payment</button>
</div>

<!-- 10. Responsive nowrap -> wrap below small -->
<div class="pack pack--wrap-max-small">
  <input type="search" class="pack__grow" aria-label="Search">
  <button class="pack__fixed">Search</button>
</div>

<!-- 11. Pull one item to the far end -->
<div class="pack">
  <button>Edit</button>
  <button>Duplicate</button>
  <button class="pack__pull">Delete</button>
</div>

<!-- 12. Nested: justified row with small-gap button group on the right -->
<div class="pack pack--justified pack--wrap-max-small">
  <h2>Project Files</h2>
  <div class="pack pack--gap-small">
    <button>Upload</button>
    <button>New Folder</button>
  </div>
</div>

<!-- 13. Equal-width action pair -->
<div class="pack pack--equal pack--gap-small">
  <button>Cancel</button>
  <button>Confirm</button>
</div>

```

---

## 7. Legacy `.layout-flex*` Mapping (for Docs / Migration Reference)

Legacy `.layout-flex*` classes had no default gap, and bare `.layout-flex` defaulted to `align-items: stretch`. Use the idiomatic column when cleaning up old manual margins, or add `--gap-none` for strict 1:1 parity.

| Legacy Class | Idiomatic Equivalent | Strict 1:1 Visual Parity |
| --- | --- | --- |
| `.layout-flex` | `.pack` | `.pack.pack--stretch.pack--gap-none` |
| `.layout-flex-center` | `.pack` | `.pack.pack--gap-none` |
| `.layout-flex-justified` | `.pack.pack--justified` | `.pack.pack--justified.pack--stretch.pack--gap-none` |
| `.layout-flex-center-all` | `.pack.pack--center` | `.pack.pack--center.pack--gap-none` |
| `.layout-flex-justify-end` | `.pack.pack--end` | `.pack.pack--end.pack--stretch.pack--gap-none` |
| `.layout-flex-baseline` | `.pack.pack--baseline` | `.pack.pack--baseline.pack--gap-none` |
| `.layout-flex-end` | `.pack.pack--align-end` | `.pack.pack--align-end.pack--gap-none` |
| `.layout-flex-column` | `.pack.pack--stack` | `.pack.pack--stack.pack--gap-none` |
| `.layout-flex-column-center` | `.pack.pack--stack.pack--center` | `.pack.pack--stack.pack--center.pack--stretch.pack--gap-none` |

---

## 8. Implementation Checklist for the Agent

1. Create `lib/scss/components/layout/_pack.scss` using `$config`, `set()`, `get()`, `styles()`, and `selector.class("pack")`, matching Ulu's formatting and SassDoc conventions.


2. Wire `_pack.scss` into the component index / main Ulu stylesheet exports (`ulu.component-pack-*`) in the **Components** layer (after Base, before Helpers).


3. Verify selector override support: confirm that overriding `"pack"` via `selector.set-class-overrides()` renames the block, all `--*` modifiers, all `__*` elements, and compound rules (`--stack` + `--reverse`, `--stack` > `__pull`, `--stack-max-*`).
4. Verify nesting isolation:
* A `.pack--gap-large` containing a nested `.pack` does not leak its gap to the inner `.pack`.
* A `.pack--equal` containing a nested `.pack` does not force equal widths on the grandchildren.
* A `.pack--stack` containing a nested horizontal `.pack` with `.pack__pull` does not override the inner horizontal pull.


5. Verify cascade precedence:
* `.pack.pack--stack.pack--align-center` centers children horizontally.
* `.pack.pack--center.pack--align-start` centers on main axis and aligns start on cross axis.
* `.pack.pack--justified.pack--stack-max-small` stacks cleanly below `small` and clears horizontal `__pull` margin.


6. Confirm zero Sass compilation warnings and verify CSS output size stays minimal with default `$config`.
7. Add documentation/examples (and tests if applicable in the repo) covering the patterns in §6 and the scope table in §1.