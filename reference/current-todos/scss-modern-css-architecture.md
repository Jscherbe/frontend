# Modern CSS Architecture: Cascade Layers, Container Queries, & Runtime CSS Vars

Architectural enhancements to `lib/scss/` that strengthen ULU's core identity as an **integration-focused, long-term design system toolkit** for CMS platforms, legacy integrations, and companion frameworks (`@ulu/frontend-vue`).

> **Why grouped together:** All three touch core SCSS architecture, stylesheet output boundaries, and component authoring conventions. Aligning on these patterns together keeps `lib/scss/` cohesive heading toward `1.0`.

---

## Project Context for Agents

- **Key files:**
  - `lib/scss/_index.scss` (main `@forward` entry point)
  - `lib/scss/stylesheets/full.scss`, `base-styles.scss`, `component-styles.scss`, `helper-styles.scss`
  - `lib/scss/base/_index.scss`, `lib/scss/components/_index.scss`, `lib/scss/helpers/_index.scss`
  - `lib/scss/_breakpoint.scss`, `lib/scss/_cssvar.scss`, `lib/scss/_selector.scss`, `lib/scss/base/_root.scss`
  - Reference architecture docs: `reference/principles/overall-system-design.md`, `reference/principles/principle-scoping--component-boundaries.md`, `README.dev.md`
- **Important SCSS constraints:**
  - ULU uses a dynamic Sass Getter/Setter pattern (`$config` + `set()` + `get()`) so top-level config propagates to all components.
  - All class selectors route through `selector.class(...)` for adjustable prefixes.
  - Never use `&` string concatenation (`&__foo`, `&--bar`).

---

## 1. Opt-in CSS Cascade Layers (`@layer`)

### Problem
ULU is specifically designed to integrate into pre-existing CMS sites (Drupal, WordPress) and mixed stacks (e.g., alongside custom site CSS or utility frameworks). Currently, there is no `@layer` support, so consumers still face selector specificity conflicts between ULU's base/component/helper styles and host site styles.

### Proposal
Support **opt-in** cascade layer emission so existing consumers see zero breaking changes, while new or migrating projects can declare a clean layer order:
- e.g., `@layer ulu.base, ulu.components, ulu.helpers;` (or configurable layer names / a single prefixable namespace like `ulu`).
- Consider how `stylesheets/full.scss` and the individual `base.styles()`, `components.styles()`, `helpers.styles()` emitters interact with layers.

### Decisions Needed (Q&A)
1. **API design:**
   - Option A: Global config flag in a core module (e.g., `selector` or new `layer` / `config` setting like `use-layers: false` and customizable layer names), automatically wrapping output inside `base.styles()`, `components.styles()`, `helpers.styles()`?
   - Option B: Dedicated helper mixins (e.g., `ulu.layers-declare()`) + optional `$layer` parameter on `base.styles()`, `components.styles()`, `helpers.styles()`?
   - Option C: Separate layered entry stylesheets alongside `stylesheets/full.scss`?
2. **Layer granularity:** Three layers (`base`, `components`, `helpers`) vs. also separating `normalize`/`reset` and `themes` (e.g., `ulu.reset, ulu.base, ulu.themes, ulu.components, ulu.helpers`)?
3. **Helper `!important` interaction:** Remember that in CSS Cascade Layers, `!important` reverses layer priority! Audit `lib/scss/helpers/` (which uses `!important` extensively) to verify behavior when layered.

---

## 2. Container Query (`@container`) Utilities & Patterns

### Problem
`lib/scss/_breakpoint.scss` and all responsive components (`card`, `data-grid`, `pack`, `tabs`, `table-scroller`, `basic-hero`, `rail`) currently rely exclusively on viewport `@media` queries. In CMS environments (Drupal Layout Builder, WordPress blocks, dashboard sidebars), a component's available width often has no relationship to viewport width.

### Proposal
Introduce container query primitives alongside viewport breakpoints:
- Either extend `lib/scss/_breakpoint.scss` (e.g., `breakpoint.container-min($size, $name: null)`, `breakpoint.container-max(...)`) or create a sibling core module (`lib/scss/_container.scss`) that can optionally reuse `breakpoint.$sizes` (or its own container size scale).
- Add a clean container-context utility/class or mixin (e.g., `container-type: inline-size`) that respects `selector.class(...)`.
- Identify high-value components that benefit most from opt-in container responsiveness:
  - `card` (horizontal vs. vertical layout based on card container width)
  - `data-grid` / `card-grid` / `tile-grid`
  - `pack` (stacking/wrapping based on container width instead of viewport)
  - `graphic-text-group` / `rail`

### Decisions Needed (Q&A)
1. **Where should mixins live?** Inside `_breakpoint.scss` (unified responsive API) or a new `_container.scss` core module?
2. **Size scale:** Share `breakpoint.$sizes` by default, or define a container-specific scale (containers are often narrower, e.g., `300px`/`480px`/`720px` vs. viewport `680px`/`1200px`/`1500px`)?
3. **Component opt-in strategy:** Should container queries be opt-in per component via config (e.g., `"use-container-queries": false`) or via explicit modifier/wrapper classes, so existing viewport behavior remains 100% backwards-compatible?

---

## 3. Runtime CSS Custom Property Conventions for Components

### Problem
Recent components (`lib/scss/components/layout/_pack.scss` with `--ulu-pack-gap`, `_data-grid.scss` gap vars, `_counter-list.scss` with `--ulu-counter-list-start`) expose runtime CSS custom properties for flexible per-instance overrides. Older components rely almost entirely on Sass compile-time config maps, which makes per-block CMS overrides, inline style adjustments, and Vue component prop bindings harder.

### Proposal
Document a clear architectural guideline (in `reference/principles/` and `README.dev.md`) and audit key components for high-leverage runtime CSS variables:
- **Naming convention:** Standardize on `--ulu-<component>-<property>` (respecting `cssvar` prefix where appropriate — confirm whether component-scoped vars always use `--ulu-` like `--ulu-pack-gap` or `cssvar.name(...)`).
- **Candidates for runtime custom properties:**
  - Layout/spacing knobs: `gap`, `columns`, `min-width`, `max-width`, `padding`, `aspect-ratio` (`data-grid`, `card-grid`, `tile-grid`, `ratio-box`, `rail`, `panel`).
  - Component visual knobs frequently varied per instance: `modal` width/max-width, `popover` max-width/z-index, `progress-bar` / `progress-circle` progress value & size, `callout` cap color, `badge` / `tag` colors.

### Decisions Needed (Q&A)
1. **Prefixing:** Should component-level runtime CSS vars always be `--ulu-<component>-<prop>` (hardcoded `--ulu-` like `pack` and `counter-list`), or honor `cssvar.$config`'s prefix?
2. **Scope of retrofit:** Document the principle for all new components and selectively retrofit only the highest-impact layout/feedback components, rather than churning every existing component?

---

## Related TODOs
- `reference/current-todos/scss-core-enhancements.md` (logical spacing, `set()` typo warnings, `themes` default tokens)
- `reference/current-todos/scss-component-enhancements.md` (`card-grid` / `tile-grid` / `flipcard-grid` alignment)
