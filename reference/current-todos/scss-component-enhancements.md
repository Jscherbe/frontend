# SCSS Component Enhancements

Unimplemented component improvements, minor polish, and potential new components from `reference/todos/scss.todo`.

## Component Polish

- **`card` title `line-height` setting**
  - File: `lib/scss/components/elements/_card.scss` (lines 115–119, 314–319)
  - Missing a dedicated `title-line-height` config option.

- **`button-verbose` `gap` layout & icon-before modifier**
  - File: `lib/scss/components/elements/_button-verbose.scss` (lines 193–210)
  - Currently uses `margin-bottom` on `:first-child` (switch to `gap` so missing children don't leave margins) and only positions the icon on the right (add icon-before/start/left modifier).

- **`definition-list` `dt`/`dd` margin options**
  - File: `lib/scss/components/lists/_definition-list.scss` (lines 101–106)
  - `dt, dd` hardcode `margin: 0`; add config options for controlling space between `dt` and `dd`.

- **`list-inline` direct descendant `> li`**
  - File: `lib/scss/components/lists/_list-inline.scss` (lines 61, 76)
  - Still uses descendant `li` instead of direct descendant `> li` (accounting for wrapper usage).

- **`list-lines` standalone utility mixin**
  - File: `lib/scss/components/lists/_list-lines.scss`
  - Expose a utility mixin for applying list-lines styles without adding the class.

- **`list-unordered` / `list-ordered` `break-inside: avoid`**
  - Files: `lib/scss/components/lists/_list-unordered.scss`, `_list-ordered.scss`, `lib/scss/_element.scss` (lines 301–350)
  - Consider adding `break-inside: avoid` on list items for CSS multi-column layouts.

- **`tabs` tablist alignment modifiers**
  - File: `lib/scss/components/collapsible/_tabs.scss`
  - Add modifiers for tablist alignment (currently only `--full-width` sets `justify-content: safe center` at line 288).

- **`captioned-figure` `center`/`center` placement option**
  - File: `lib/scss/components/layout/_captioned-figure.scss` (lines 173–189)
  - Currently only handles top/bottom+center and left/right+center.

- **`wysiwyg` excludes refactored to dedicated mixins**
  - File: `lib/scss/components/editorial/_wysiwyg.scss` (lines 25–26, 78–81)
  - Still hardcodes `(".list-lines",)` / `(".counter-list",)` in `$config` instead of letting modules push excludes via mixins.

- **`accordion` animation & caret swap/rotate**
  - Files: `lib/scss/components/collapsible/_accordion.scss`, `lib/scss/base/_elements.scss` (lines 189–203)
  - Consider `::details-content` + `interpolate-size` animation when browser support is ready, and support for caret icon swap vs rotate.

## Architectural / Q&A Items

- **`card-grid` / `tile-grid` / `flipcard-grid` alignment & modifiers map**
  - Files: `lib/scss/components/elements/_card-grid.scss`, `lib/scss/components/elements/_tile-grid.scss`, `lib/scss/components/collapsible/_flipcard-grid.scss`
  - Decide whether to unify/align interfaces or add a modifiers map (columns/gap/breakpoints) to `card-grid`. Also review horizontal card rigid aside layout when empty/skeleton (`_card.scss` lines 609–625).

- **`container` presets (`full`/`fit`/`fill`) & location**
  - Files: `lib/scss/_layout.scss` (lines 131–140), `lib/scss/base/_layout.scss` (lines 47–63)
  - Decide whether to keep in `base/layout` or move to `components`, and whether to add preset containers (`full`/`fit`/`fill`) and default mobile margins.

- **New components to consider**
  - `stepper` (navigation / multi-step progress indicator — pairs well with `scroll-anchors` steppers and multi-step forms)
  - `avatar` (elements / user or entity identity lockup — image, initials fallback, status indicator, avatar group stack)
  - `icon-header` (or generic `[icon] [text] [control]` layout component)
  - `button-nav`
  - `date-box` (note: `reference/code-todo/_date-box.scss` no longer exists; `stamp` now covers Month/Day lockups)
