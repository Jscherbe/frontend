# SCSS Units Adoption Audit & Refactor

Now that `lib/scss/_units.scss` supports passthrough values, proportional multiplier presets (`default`, `small-x`, `small`, `large`, `large-x`, `large-xx`), `units.exists()`, and responsive breakpoint maps (`--ulu-unit-{name}` via `base/_root.scss`), audit the library and route appropriate spacing configs through `units.get()`.

Defaults do **not** need to stay 1-to-1 where switching a hardcoded length (e.g., `1rem`, `0.5rem`, `2rem`) to a unit preset string (`"default"`, `"small-x"`, `"large"`) gives better global spacing control.

---

## Working Agreement (Interactive Flow)

- Work through **one batch (or a few related modules) at a time**.
- For each module (or small group), inspect `$config` and style usage, propose a concise table of recommended changes (config property, current default, proposed default, whether it routes through `units.get()`), and **pause to ask/confirm** with the user before editing—especially on default changes or `em` vs. `units.get()` judgment calls.
- Check off each file in this checklist as it is reviewed/updated.
- Update SassDoc `@prop` annotations when defaults or accepted types change.
- Do not run `npm run dev` or test commands; let the user run builds/tests manually.

---

## Conversion Guidelines

1. **Lazy resolution only (no `units.get()` in `$config`)**
   - Store token strings (`"default"`, `"small"`, `"large"`) or literal values in `$config`, and resolve via `units.get(get("..."))` inside `@mixin styles` or helper mixins.
   - Never call `units.get(...)` inside `$config: (...) !default;`—that captures defaults at module load time before user `ulu.units-set()` calls run.

2. **What should flow through `units.get()`**
   - Structural/layout spacing: gaps, gutters, outer margins, container/panel/card/section padding, stack/grid spacing, and spacing modifier maps.
   - Passing a config through `units.get()` is always safe even when the default stays a literal (e.g. `1em` or `12px`), because `units.get()` passes through unitful numbers, `var()`, `clamp()`, `auto`, lists, `null`, and `false`—while letting users override with `"small"`, `"large"`, or `1.5`.

3. **What should generally stay local `em` or `px` (unless confirmed otherwise)**
   - Micro-spacing tied to local `font-size` (`em` padding inside buttons, badges, tags, form controls; paragraph/heading `margin-top`/`margin-bottom`).
   - Borders, `border-radius`, focus outline widths, and `px` visual details.
   - Container `width` / `max-width` scales (owned by `_layout.scss`).

4. **Math safety with dynamic units (`var()` / `clamp()`)**
   - When a value routed through `units.get()` is negated or combined with another length, use uninterpolated Dart Sass `calc()` (e.g., `calc($val * -1)`, `calc($a + $b)`) instead of Sass operators (`0 - $val`, `$a + $b`).
   - Dart Sass folds static numbers at compile time (zero CSS bloat) while supporting `var(--ulu-unit-*)` and `clamp()` without errors.
   - Avoid `#{ ... }` interpolation inside `calc()` when inputs may be static numbers, as interpolation disables compile-time simplification.
   - Flag any property that *must* stay a static Sass number (e.g., used in `@if ($x > 0)`, `math.div()`, or `@media`).

---

## Module Checklist

### Batch 1: Core, Base & Helpers
- [ ] `lib/scss/_element.scss` (check `margin*`, `$rule-margins`, `cap-appearance` offset `0 - $offset` → `calc($offset * -1)`)
- [ ] `lib/scss/_layout.scss` (check `margin`, section spacing)
- [ ] `lib/scss/_form.scss`
- [ ] `lib/scss/_button.scss`
- [ ] `lib/scss/_typography.scss`
- [ ] `lib/scss/base/_elements.scss`
- [ ] `lib/scss/base/_layout.scss`
- [ ] `lib/scss/helpers/_utilities.scss`

### Batch 2: Layout Components (`lib/scss/components/layout/`)
- [ ] `_pack.scss` *(priority: currently calls `units.get()` eagerly inside `$config`—switch defaults to token strings and resolve lazily in `@mixin styles`)*
- [ ] `_adaptive-spacing.scss` *(check how this relates to the new responsive unit maps)*
- [ ] `_data-grid.scss`
- [ ] `_basic-hero.scss`
- [ ] `_hero.scss`
- [ ] `_captioned-figure.scss`
- [ ] `_graphic-text-group.scss`
- [ ] `_image-grid.scss`
- [ ] `_overlay-section.scss`
- [ ] `_panel.scss`
- [ ] `_rail.scss`
- [ ] `_ratio-box.scss`
- [ ] `_table-scroller.scss`
- [ ] `_fill-context.scss`

### Batch 3: Collapsible Components (`lib/scss/components/collapsible/`)
- [ ] `_accordion.scss`
- [ ] `_flipcard.scss`
- [ ] `_flipcard-grid.scss`
- [ ] `_modal.scss`
- [ ] `_popover.scss`
- [ ] `_scroll-slider.scss`
- [ ] `_slider.scss`
- [ ] `_tabs.scss`

### Batch 4: Editorial Components (`lib/scss/components/editorial/`)
- [ ] `_callout.scss`
- [ ] `_headline-label.scss`
- [ ] `_links.scss`
- [ ] `_pull-quote.scss`
- [ ] `_rule.scss`
- [ ] `_rule-inline.scss`
- [ ] `_wysiwyg.scss`

### Batch 5: Element Components (`lib/scss/components/elements/`)
- [ ] `_badge.scss`
- [ ] `_badge-stack.scss`
- [ ] `_button.scss`
- [ ] `_button-group.scss`
- [ ] `_button-verbose.scss`
- [ ] `_card.scss`
- [ ] `_card-grid.scss`
- [ ] `_css-icon.scss`
- [ ] `_stamp.scss`
- [ ] `_tag.scss`
- [ ] `_tagged.scss`
- [ ] `_tile-button.scss`
- [ ] `_tile-grid.scss`
- [ ] `_tile-grid-overlay.scss`
- [ ] `_vignette.scss`

### Batch 6: List Components (`lib/scss/components/lists/`)
- [ ] `_counter-list.scss`
- [ ] `_data-list.scss`
- [ ] `_data-table.scss`
- [ ] `_definition-list.scss`
- [ ] `_list-inline.scss`
- [ ] `_list-lines.scss`
- [ ] `_list-ordered.scss`
- [ ] `_list-unordered.scss`
- [ ] `_sticky-list.scss`

### Batch 7: Navigation Components (`lib/scss/components/navigation/`)
- [ ] `_breadcrumb.scss`
- [ ] `_drilldown.scss`
- [ ] `_menu-stack.scss`
- [ ] `_nav-strip.scss`
- [ ] `_pager.scss`
- [ ] `_skip-link.scss`

### Batch 8: Forms & Feedback (`lib/scss/components/forms/`, `feedback/`)
- [ ] `forms/_form-theme.scss`
- [ ] `forms/_input-group.scss`
- [ ] `forms/_switch.scss`
- [ ] `feedback/_placeholder-block.scss`
- [ ] `feedback/_progress-bar.scss`
- [ ] `feedback/_progress-circle.scss`
- [ ] `feedback/_skeleton.scss`
- [ ] `feedback/_spoke-spinner.scss`

### Wrap-Up
- [ ] Add a concise user-facing summary of notable spacing/default updates under `## 0.8.0` in `CHANGELOG.md`.
