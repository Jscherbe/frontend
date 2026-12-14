# Design Brief: Micro Layout Component

> **Purpose of this document:** Hand-off brief for exploring and designing a new **micro layout component** for the Ulu frontend library. The goal is a design proposal (selector API, modifiers, config, examples), **not** implementation. The broader migration/work plan is handled separately in `layout-system-update-2026.md`.

---

## 1. The Ask

Design a small, flexible, highly readable component for **micro layouts**: the small arrangements of things inside components and content (icon + label, title + action, button rows, meta lines, media + text, stacked groups, centered blocks, etc.).

Qualities we want: **smart, minimal, clever, readable, flexible, fluid, clear.**

The output should be a proposal covering:

1. Component name and selector structure (BEM)
2. The full modifier vocabulary (container + item level)
3. How spacing (gap) works and ties into the library's spacing scale
4. How (rare) responsive behavior is handled
5. SCSS config shape (`$config`, `set()`, `get()`, `styles()`)
6. Markup examples for common real-world patterns
7. Old → new mapping for the legacy classes (see §5)
8. Trade-offs and rejected alternatives with reasoning

---

## 2. Library Context

**Ulu** is an npm frontend library (SCSS + JS) with a Vue companion library. Source: `lib/scss/`. It is used in active production projects across different stacks: **Twig/Drupal, Vue, React**, and static HTML.

### Stylesheet layers (output order)
1. **Base** (`lib/scss/base/`): element defaults, containers, current `.layout-flex*` classes
2. **Components** (`lib/scss/components/`): BEM components, configurable. The new component goes in `components/layout/`
3. **Helpers** (`lib/scss/helpers/`): override utilities output last (`.margin-*`, `.align-items-*`, etc.)

### Module conventions (every component follows this)
```scss
$config: ( "gap" : 1em, ... ) !default;
@mixin set($changes) { $config: map.merge($config, $changes) !global; }
@function get($name) { @return utils.require-map-get($config, $name, "name [config]"); }
@mixin styles { $prefix: selector.class("name"); #{ $prefix } { ... } }
```
- Class names always go through `selector.class("name")`. This supports a global prefix and per-class overrides (`selector.set-class-overrides()`), so users can rename components to avoid collisions.
- Public API is forwarded as `ulu.component-{name}-set()`, `ulu.component-{name}-styles()`, etc.
- Code style: double quotes, semicolons, spaces inside interpolation `#{ $var }`, SassDoc comments with capitalized types (`{String}`, `{Map}`).

### Relevant core modules
- **`_units.scss`**: Shared spacing scale used by margin/padding helpers. `units.get("small")` or `units.get(2)` (multiplier).
  ```scss
  "default": 1rem, "large": 2rem, "large-x": 3rem, "large-xx": 4rem, "small": 0.75rem, "small-x": 0.5rem
  ```
- **`_breakpoint.scss`**: Named breakpoints `small` (680px), `medium` (1200px), `large` (1500px), in em. Mixins `breakpoint.min($name)`, `breakpoint.max($name)`. Existing naming precedent: `.hidden-min-small`, `.hidden-max-small`.
- **`_layout.scss`**: Containers, `$widths` (`small-x` 6rem, `small` 8rem, `medium` 16rem, `large` 32rem), `$max-widths`.
- **`cssvar`**: Library emits/uses custom properties prefixed `--ulu-*`.

---

## 3. Existing Layout Tools (and their gaps)

### 3a. `data-grid` (keep as is, it is out of scope)
The major responsive page grid. It uses a data attribute (`data-grid="columns: 6, gutter-scale: small"`) with a JS/Vue companion for position detection. It works well. It is mentioned here only because it is the "macro" counterpart: the new component is **not** a page grid.

### 3b. Base `.layout-flex*` (`lib/scss/base/_layout.scss`), to be deprecated
```
.layout-flex                 display:flex
.layout-flex-justified       + justify-content: space-between
.layout-flex-center          + align-items: center          ← most used (~240 uses in docs/site)
.layout-flex-center-all      + align-items & justify-content: center
.layout-flex-justify-end     + justify-content: flex-end
.layout-flex-baseline        + align-items: baseline
.layout-flex-end             + align-items: flex-end
.layout-flex-column          + flex-direction: column
.layout-flex-column-center   + column + justify-content: center
```
**Problems:** fixed presets that can't be combined; ambiguous names ("center" = cross axis only? both?); no gap; no wrap; verbose.

### 3c. Helper flex utilities (`lib/scss/helpers/_utilities.scss`), being renamed/deprecated separately
`.align-items-*`, `.justify-content-*` (~150 uses of `justify-content-end`), `.align-self-*`, `.flex-grow`, `.flex-wrap`, `.flex-shrink`, `.flex-basis-full`, `.display-flex`. These are verbose and slightly inconsistent (`flex-start` vs `start`). Old names will move to an opt-in module, `deprecated/layout-utilities`.

### 3d. `rail` component (`lib/scss/components/layout/_rail.scss`): keep, use as a style reference
Purpose-built for title lockups and toolbars. It is well liked and heavily used (~1,100 uses). It is a good reference for the tone and size of a Ulu component:
```scss
.rail                { display:flex; align-items:center; flex-wrap:wrap; gap: 1em; margin-bottom: 1.5em; }
.rail--rule          { border-bottom + padding-bottom }
.rail--justified     { justify-content: space-between; }
.rail--baseline      { align-items: baseline; }
.rail--nowrap        { flex-wrap: nowrap; overflow-x: auto; }
.rail__item--pull    { margin-inline-start: auto; }
.rail__item--separator { border-inline-start + padding }
.rail__item--gap-{ small|none|large }  // per-item gap override via negative/adjusted margin
```
The new component should feel like a sibling of rail, but general-purpose (no margin-bottom, no rule, no assumptions about content).

---

## 4. Constraints and Principles (from the library author)

1. **BEM classes only.** No attribute-based API, no global single-purpose utility classes. Reasons: name collisions with other libraries, harder to manage/clean up, utilities become disconnected from the component and less encapsulated. Everything is scoped under the component block (e.g. `.block`, `.block--modifier`, `.block__item--modifier`).
2. **Full words over abbreviations.** This matters for unfamiliar teams and non-English speakers. Abbreviations only when they truly make sense. **No Tailwind/Bootstrap-style cryptic names** (`.d-flex`, `.gap-2`, `.jc-sb`).
3. **Minimize prefix-repetition clutter.** BEM inherently repeats the block name in modifiers (`block block--a block--b block--c`). This is the core tension to solve. Ideas to explore:
   - A **short but meaningful block name**
   - **Fewer, smarter modifiers** that each express intent (one modifier doing what three CSS properties do), rather than one modifier per CSS value
   - **Sensible defaults** so the bare block covers the most common case with no modifiers
   - **Custom properties** for fluid/tunable values (e.g. `style="--ulu-{name}-gap: 0.25rem"` as an escape hatch), keeping the class list small
   - Any other clever approach that stays BEM and readable
4. **Legibility for developers.** Someone reading markup should understand the resulting layout without opening the CSS. Names should describe the *result/intent*, not necessarily mirror CSS property names, unless mirroring is clearer.
5. **Rarely responsive.** Micro layouts seldom need breakpoints. When they do, it is almost always to **wrap** or **stack** below a breakpoint. Don't build a full responsive matrix.
6. **Framework friendly.** Must be easy to compose in Twig/Drupal (`attributes.addClass([...])`, Views/Layout Builder class fields), Vue (`:class` arrays/objects, class fallthrough merging), and React (`className` + `clsx`). Classes are chosen partly because they merge cleanly in all of these.
7. **Configurable and renamable.** Everything goes through `selector.class()`. Gap scale and breakpoints come from config/core modules.
8. **Nesting must be safe.** Micro layouts nest often (a row containing a stacked group containing a row). Modifiers on a parent must not leak into nested instances (avoid descendant selectors that would cascade; direct-child `>` selectors are fine).

### Naming notes
- **Avoid `.layout`** as the block name: Drupal core outputs `.layout`, `.layout--twocol-section`, `.layout__region`.
- Existing classes to avoid colliding with: `.rail`, `.center` (helper, auto margins), `.flow-inline` (helper), `.container`, `.panel`, `.flex-*` helpers.
- Candidate names discussed so far (not decided): `cluster`, `arrange`, `group` (likely too generic), `flex-layout` (awkward if a grid mode is added). New ideas are welcome.

---

## 5. Use Cases to Validate Against

The design should express each of these clearly and with few classes:

| # | Pattern | Current markup (typical) |
|---|---|---|
| 1 | Icon + text, vertically centered, small gap | `layout-flex-center` + manual margin on icon |
| 2 | Title on left, action/link on right | `layout-flex-justified` + `align-items-center` (or `rail rail--justified`) |
| 3 | Row of buttons/tags that wraps | `layout-flex flex-wrap` + margins |
| 4 | Content centered both ways in a box | `layout-flex-center-all` |
| 5 | Vertical stack with consistent gap | `layout-flex-column` + margins |
| 6 | Items aligned to text baseline (label + value, meta line) | `layout-flex-baseline` |
| 7 | Group pushed to the end | `layout-flex-justify-end` / `justify-content-end` |
| 8 | Media + text where text grows and media stays fixed | `layout-flex` + `flex-grow` on item + width helper |
| 9 | Row that stacks to a column below `small` | custom CSS today |
| 10 | Row that switches from nowrap to wrap below a breakpoint | custom CSS today |
| 11 | One item pushed to the far end (like `rail__item--pull`) | `margin-left-auto` helper |
| 12 | Nested: justified row whose right side is a small-gap button group | combination of the above |

Optional, if it fits cleanly: a light **grid** mode for "auto-fit equal columns with a minimum width" (e.g. card-ish tiles inside a component), possibly using `layout.$widths` as the minimums. Only include it if it doesn't compromise the simplicity of the flex case.

---

## 6. Open Design Questions to Explore

- **Defaults:** What should the bare block do? (e.g. row, `align-items: center`, default gap, no wrap?) Note that legacy `.layout-flex-center` had **no gap**, which affects migration parity.
- **Axis vocabulary:** `align`/`justify` are confusing to many developers because they swap meaning with direction. Is there clearer intent-based language (e.g. `--spread`, `--end`, `--center`, `--stack`, `--middle`), or is mirroring CSS more honest? How should direction (row vs stack/column) interact with alignment modifier names?
- **Gap:** Modifiers tied to `units.$config` names (`--gap-small`), a custom property only, or both? Should gap be applied via `gap`, or does something like rail's per-item gap override make sense?
- **Item element:** Is `__item` needed at all, or can container modifiers + `>` child rules cover most cases? Which item modifiers are essential (grow, fixed/no-shrink, push, full-width, self-alignment)?
- **Responsive:** Naming for "stack below breakpoint" / "wrap below breakpoint" consistent with `hidden-max-small` precedent (e.g. `--stack-max-small`)? Generated from `breakpoint.$sizes`, with config to limit output?
- **Output size:** How to keep CSS output lean (config toggles for which modifiers/breakpoints/gaps are emitted)?
- **Relationship to rail:** Could rail eventually be expressed with or built on shared mixins from this component? (No changes to rail now, just note opportunities.)
- **Escape hatches:** Which values should be exposed as custom properties (`--ulu-{name}-gap`, `--ulu-{name}-align`, etc.) so authors can tune a layout inline without new modifiers?

---

## 7. Deliverable Format

A markdown proposal containing:
- Recommended block name (with 1–2 alternates and reasoning)
- Selector/modifier reference table (class → CSS → intent)
- Defaults and custom properties
- Config map sketch (SCSS, following the module conventions above)
- Markup examples for every use case in §5
- Legacy mapping table (`.layout-flex*` → new)
- Rejected alternatives and why
- Any open questions for the library author

Keep it focused on the component design. Migration phasing, the deprecated module, and changelog work are handled in the separate work plan.

