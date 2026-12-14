# SCSS Form & Form-Theme Fixes

Fixes and theming updates for `lib/scss/_form.scss` and `lib/scss/components/forms/_form-theme.scss`.

## Tasks

- **Prevent `input-border-radius` from affecting checkboxes/radios** (`reference/todos/project.todo`)
  - File: `lib/scss/_form.scss` (lines 452–454)
  - Issue: `@mixin form-item-block()` outputs `input { border-radius: get("input-border-radius"); }`, which hits checkboxes and radios inside block form items.

- **Add `<select>` and `<option>` color & background-color options** (`reference/todos/scss.todo`)
  - File: `lib/scss/_form.scss` (lines 103, 195–213)
  - Issue: Only `"select-background-color": null` exists; there is no `select-color` or `<option>` color/background styling (needed for Edge native dropdowns in dark-scheme sections).

- **Make `form-theme` dark/light theme aware** (`reference/todos/docs.todo`)
  - Files:
    - `lib/scss/_form.scss` (lines 50, 60–63, 72–73)
    - `site/src/templates/shortcodes/liveDemo.js` (line 14, currently forces `theme-light`)
  - Issue: `input-background-color`, `check-input-background-color*`, `check-input-outline-focus`, and `check-input-touch-color-hover` still default to hardcoded `white` / `#e8e8e8` instead of theme-aware palette tokens.

- **Label-before-input modifier (Needs Q/A)** (`reference/todos/project.todo`)
  - File: `lib/scss/components/forms/_form-theme.scss`
  - Issue: `.form-theme__item` is flex by default while `--text`/`--file`/`--select`/`--textarea` switch to block; decide whether to add/document an explicit inline/label-before modifier for text/select inputs (and how it maps to `frontend-vue`).
