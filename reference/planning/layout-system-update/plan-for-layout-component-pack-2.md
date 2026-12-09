# Component Implementation Plan: `pack` (Micro Layout)

## 1. Purpose & Scope

Build a general-purpose flexbox micro-layout component named **`pack`** in `lib/scss/components/layout/`. It replaces the deprecated base `.layout-flex*` presets and handles ad-hoc 1D UI arrangements—on-the-fly toolbars, title + action lockups, callout box inner layouts, button/tag groups, meta lines, centered states, and vertical stacks.

### Scope Boundaries & Sibling Components

| Tool | Responsibility |
| --- | --- |
| **`.pack`** *(this module)* | General-purpose 1D micro layouts, child flex tension (`__push`, `__pull`, `__grow`, `__fixed`), gap, and visual alignment |
| **`.graphic-text-group`** | Icon/graphic + text/title lockups in all arrangements |
| **`.rail`** | Opinionated toolbars and title lockups with bottom margin, rules, separators, and horizontal scroll *(leave untouched)*

 |
| **`.tile` / `.tile-grid**` | Homogeneous 2D repeating item grids |
| **`data-grid`** | Macro page and section grids with explicit column spans

 |
| **Static utilities** | Widths (`width-*`, `max-width-*`), per-item margin adjustments (`margin-*`), and outer spacing composed directly onto `.pack` or its children

 |

**Explicitly out of scope for `.pack`:** 2D grids, per-item margin/gap classes (use static margin utilities), widths, visual chrome (borders/dividers/padding/default outer margins), and full responsive matrices.

---

## 2. File Placement, Exports & Coding Standards

Follow standard Ulu component module conventions:

* **Source file:** `lib/scss/components/layout/_pack.scss`
* **Public API exports:** Forward through the library's component index as:
* `ulu.component-pack-set($changes)`
* `ulu.component-pack-get($name)`
* `ulu.component-pack-styles()`


* **Selector abstraction:** Generate all selectors through `$prefix: selector.class("pack");` so global prefixes and `selector.set-class-overrides()` rename every block, modifier, element, and compound rule automatically.
* **Code style & SassDoc:** Double quotes, semicolons, spaces inside interpolations (`#{ $var }`), SassDoc comments with capitalized types (`{String}`, `{Map}`, `{List}`), and custom properties prefixed `--ulu-pack-*`.
* **Core dependencies:** `_units.scss` (`units.get(...)`), `_breakpoint.scss` (`breakpoint.max(...)`), `_selector.scss`, and `_utils.scss` (`utils.require-map-get(...)`).



---

## 3. Mental Model: Visual Container + Child Tension

Instead of mirroring raw CSS flexbox axes (which swap meaning when `flex-direction` changes), `.pack` combines two concepts:

1. **Axis-translating, RTL-safe container alignment:**
* `--top` and `--bottom` **always** mean vertical alignment (whether in a row or `--stack`).
* `--start` and `--end` **always** mean horizontal alignment (logical inline axis, so layouts flip automatically under `dir="rtl"` without extra CSS).
* `--center` centers both axes; `--justified` distributes space between items (matching `rail--justified`).




2. **Child-level spatial tension (direct BEM elements, no base `__item` required):**
* Children declare how they behave inside the pack (`__push`, `__pull`, `__grow`, `__fixed`, `__full`), minimizing parent modifier bloat and enabling multi-group toolbars and bottom-pinned callout footers without extra wrapper divs.



---

## 4. Selector & CSS Specification

**Cascade order and specificity are critical.** Use `:where()` on compound state checks so every container modifier stays at `(0, 1, 0)` specificity—allowing later modifiers, `--stack-max-{bp}`, and Ulu's Helpers layer to override cleanly without `!important`.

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

* **Nesting safety:** Resetting `--ulu-pack-gap` on the base block ensures a parent's `--gap-*` modifier or inline `style="--ulu-pack-gap: ..."` never leaks into a nested `.pack`.

### 4.2 Flow & Sizing Modifiers

| Selector | CSS | Intent |
| --- | --- | --- |
| `--wrap` | `flex-wrap: wrap;` | Wrapping rows of tags, chips, buttons |
| `--stack` | `flex-direction: column; align-items: stretch;` | Vertical stack; resets cross-axis to `stretch` |
| `--equal` | `> * { flex: 1 1 0; min-width: 0; }` | Equal-width direct children (modal action pairs, stat strips); `>` prevents nesting leaks |

### 4.3 Combined & Distribution Modifiers

| Selector | CSS | Intent |
| --- | --- | --- |
| `--justified` | `justify-content: space-between;` | Spreads first/last items apart (matches `rail--justified`)

 |
| `--center` | `justify-content: center; align-items: center;` | Centers on both axes (works in rows and stacks) |

### 4.4 Axis-Translating Visual Alignment Modifiers *(emit AFTER `--stack` and `--center`)*

Keep all rules at `(0, 1, 0)` specificity using `:where()`:

```scss
// Shared (same meaning in row and stack)
#{ $prefix }--baseline { align-items: baseline; }
#{ $prefix }--stretch  { align-items: stretch; }

// Row mode (default)
#{ $prefix }--top:where(:not(#{ $prefix }--stack))    { align-items: flex-start; }
#{ $prefix }--bottom:where(:not(#{ $prefix }--stack)) { align-items: flex-end; }
#{ $prefix }--start:where(:not(#{ $prefix }--stack))  { justify-content: flex-start; }
#{ $prefix }--end:where(:not(#{ $prefix }--stack))    { justify-content: flex-end; }

// Stack mode (SCSS absorbs the flexbox axis swap)
#{ $prefix }--stack:where(#{ $prefix }--top)    { justify-content: flex-start; }
#{ $prefix }--stack:where(#{ $prefix }--bottom) { justify-content: flex-end; }
#{ $prefix }--stack:where(#{ $prefix }--start)  { align-items: flex-start; }
#{ $prefix }--stack:where(#{ $prefix }--end)    { align-items: flex-end; }

```

* *Why this works so cleanly:* `.pack.pack--stack.pack--center.pack--top` centers horizontally (`align-items: center` from `--center`) and pins to the top (`justify-content: flex-start` from `--stack:where(--top)`). `.pack.pack--stack.pack--end` aligns children to the inline end without touching vertical flow.

### 4.5 Gap Modifiers

Generated dynamically from `get("gaps")`:

```scss
@each $name, $value in get("gaps") {
  #{ $prefix }--gap-#{ $name } {
    --ulu-pack-gap: #{ $value };
  }
}

```

Inline escape hatch for one-off spacing: `style="--ulu-pack-gap: 0.35em"`. For individual child spacing overrides, compose Ulu's static margin utility classes directly on the child.

### 4.6 Child Elements (Tension & Sizing)

Direct BEM elements—no base `__item` class required:

| Selector | Row CSS (default) | Stack Override (`#{ $prefix }--stack > ...`) | Intent |
| --- | --- | --- | --- |
| `__push` | `margin-inline-end: auto;` | `margin-inline-end: 0; margin-block-end: auto;` | Pushes everything *after* it to the far end (or bottom) |
| `__pull` | `margin-inline-start: auto;` | `margin-inline-start: 0; margin-block-start: auto;` | Pulls *itself* (and trailing items) to the far end (or bottom) |
| `__grow` | `flex: 1 1 auto; min-width: 0;` | `min-width: auto; min-height: 0;` | Absorbs remaining space without flex blowout |
| `__fixed` | `flex: 0 0 auto;` | *(same)* | Refuses to shrink or grow |
| `__full` | `flex-basis: 100%;` | *(no-op)* | Forces item onto its own full line inside `--wrap` |

*(Direct-child `>` selectors on `--stack` overrides ensure nested horizontal `.pack` instances inside a vertical `.pack--stack` are never affected.)*

### 4.7 Responsive Modifiers *(emit LAST)*

Generated dynamically from `get("responsive-breakpoints")`, matching `hidden-max-{bp}`:

```scss
@each $bp in get("responsive-breakpoints") {
  @include breakpoint.max($bp) {
    #{ $prefix }--stack-max-#{ $bp } {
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

    #{ $prefix }--wrap-max-#{ $bp } {
      flex-wrap: wrap;
    }
  }
}

```

* Clearing `margin-inline-start` / `margin-inline-end` on `> __pull` and `> __push` ensures desktop toolbar springs collapse into a clean, full-width vertical stack on small screens.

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
  "responsive-breakpoints": ("small")
) !default;

```

* **`gap`:** Defaults to `units.get("default")` (`1rem`) for scale consistency across Ulu (overridable to `1em` or any value via `ulu.component-pack-set()`).


* **`gaps`:** Map of suffix → value. Passing `()` disables gap modifiers.
* **`responsive-breakpoints`:** Defaults to `("small")` to keep CSS lean. Projects can add `"medium"` / `"large"` or pass `()` to disable responsive rules.

---

## 6. Reference Markup Patterns (for Docs / Storybook / Tests)

```html
<!-- 1. On-the-fly toolbar (left controls, centered status, right actions) -->
<div class="pack pack--wrap-max-small">
  <button>Filter</button>
  <button class="pack__push">Sort</button>
  <span class="pack__fixed">42 results</span>
  <button class="pack__pull">Export</button>
  <button>New Item</button>
</div>

<!-- 2. Title + multiple actions (no extra wrapper needed) -->
<div class="pack pack--baseline">
  <h2 class="pack__push">Recent Activity</h2>
  <a href="/archive">Archive</a>
  <a href="/all">View all</a>
</div>

<!-- 3. Callout box inner layout (header + body + bottom-pinned footer) -->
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

<!-- 6. Search input + fixed submit button that wraps on small screens -->
<div class="pack pack--wrap-max-small">
  <input type="search" class="pack__grow" aria-label="Search">
  <button class="pack__fixed">Search</button>
</div>

<!-- 7. Responsive header row -> vertical stack below small -->
<div class="pack pack--justified pack--stack-max-small">
  <h2>Billing Settings</h2>
  <button>Update Payment</button>
</div>

<!-- 8. Equal-width action pair -->
<div class="pack pack--equal pack--gap-small">
  <button>Cancel</button>
  <button>Confirm</button>
</div>

<!-- 9. Nested: justified row with a small-gap button group on the end -->
<div class="pack pack--justified pack--wrap-max-small">
  <h2>Project Files</h2>
  <div class="pack pack--gap-small">
    <button>Upload</button>
    <button>New Folder</button>
  </div>
</div>

```

---

## 7. Legacy `.layout-flex*` Mapping (for Docs / Migration Reference)

Legacy `.layout-flex*` classes had no default gap, and bare `.layout-flex` defaulted to `align-items: stretch`. Use the idiomatic equivalent when cleaning up old manual margins, or add `--gap-none` for strict 1:1 visual parity.

| Legacy Class | Idiomatic Equivalent | Strict 1:1 Visual Parity |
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

---

## 8. Implementation Checklist for the Agent

1. Create `lib/scss/components/layout/_pack.scss` using `$config`, `set()`, `get()`, `styles()`, and `selector.class("pack")`, following Ulu's formatting and SassDoc conventions.


2. Wire `_pack.scss` into the component index / main Ulu stylesheet exports (`ulu.component-pack-*`) in the **Components** layer (after Base, before Helpers).


3. Verify `selector.set-class-overrides()` renames the block, all `--*` modifiers, all `__*` elements, `:where()` compound selectors, and responsive rules cleanly.
4. Verify axis translation and `(0, 1, 0)` specificity:
* `.pack.pack--top` vs `.pack.pack--stack.pack--top`
* `.pack.pack--end` vs `.pack.pack--stack.pack--end`
* `.pack.pack--stack.pack--center.pack--top` (horizontally centered, top-pinned)
* `.pack.pack--end.pack--stack-max-small` (collapses cleanly to full-width stack below `small`)
* Helper utilities (`.margin-*`, etc.) override `.pack` rules without specificity conflicts.


5. Verify nesting isolation:
* `.pack--gap-large` containing a nested `.pack` does not leak its gap.
* `.pack--equal` containing a nested `.pack` does not force equal widths on grandchildren.
* `.pack--stack` containing a nested horizontal `.pack` with `__push` / `__pull` does not override the inner horizontal springs.


6. Confirm zero Sass compilation warnings and lean default CSS output.
7. Add documentation/examples (and tests if applicable in the repo) covering the patterns in §6, the RTL-safe visual alignment model in §3, and the sibling scope table in §1.