# SCSS Form Controls & Field Anatomy Completeness

Expands the newly extracted core `lib/scss/_form.scss` and `lib/scss/components/forms/_form-theme.scss` to cover missing native HTML form controls and a standardized, non-CMS-specific field anatomy.

> **Relationship to existing TODOs:**
> - Read `reference/current-todos/scss-form-fixes.md` first — that file tracks concrete bugfixes and light/dark theme fixes for `_form.scss` and `_form-theme.scss`.
> - Recommend working on this **alongside or right after** `scss-form-fixes.md` (and with `a11y-motion-and-forced-colors.md` in mind so new controls are theme-aware and high-contrast safe from day one).

---

## Project Context for Agents

- In `0.8.0`, control styles and `$config` were split out of `lib/scss/components/forms/_form-theme.scss` into `lib/scss/_form.scss` (with standalone mixins `form.input-text()`, `form.select()`, `form.textarea()`, `form.checkbox()`, `form.radio()`).
- `lib/scss/_form.scss` already defines `"file-button-style": true` at line 35, **but that config key is currently unused anywhere in `lib/scss/`**.
- `lib/scss/components/forms/_form-theme.scss` currently lumps `[type="file"]` into `form.input-text()` (line 123) and does not style `input[type="range"]` at all.
- Check `lib/scss/_form.demo.html` and `lib/scss/components/forms/_form-theme.demo.html` (if present) for current markup contracts.
- Follow ULU SCSS conventions (`README.dev.md`): no `&` BEM interpolation, modifier-prefixed config keys, theme-aware `color.get(...)` tokens rather than hardcoded `white`/`#e8e8e8`.

---

## 1. Range Input (`input[type="range"]`) Styling

### Problem
`_form.scss` provides core mixins for text inputs, selects, textareas, checkboxes, and radios, plus `components/forms/_switch.scss` for switches — leaving `input[type="range"]` as the primary native HTML control with no ULU styling.

### Scope
- Add `form.range()` core mixin in `lib/scss/_form.scss` and wire it into `_form-theme.scss`.
- Configurable track height, track background, track border-radius, thumb size, thumb color/border/radius, focus-visible ring, and disabled opacity.
- Handle cross-browser pseudo-elements cleanly (`::-webkit-slider-runnable-track`, `::-webkit-slider-thumb`, `::-moz-range-track`, `::-moz-range-thumb`, `::-moz-range-progress`).
- Support optional runtime CSS custom property for progress fill (e.g., `--ulu-range-progress`) if desired, while looking great purely with native HTML + CSS.

---

## 2. Dedicated File Input (`input[type="file"]`) Styling

### Problem
- `lib/scss/_form.scss` line 35 already has `"file-button-style": true`, suggesting button-styled file inputs were intended, yet nothing consumes it.
- Currently `_form-theme.scss` line 123 styles `[type="file"]` with `form.input-text()`, leaving the native `::file-selector-button` unstyled or awkwardly matched to text inputs.

### Scope
- Add `form.file()` core mixin in `lib/scss/_form.scss` (styling `::file-selector-button` using `button` module tokens/styles when `file-button-style` is enabled, plus hover/focus/disabled states and spacing between button and filename).
- Wire into `_form-theme.scss` instead of lumping `[type="file"]` into `form.input-text()`.

---

## 3. Standardized Field Anatomy & States in `_form-theme.scss`

### Problem
Much of `_form-theme.scss`'s layout and validation styling grew around Drupal markup conventions (`.form-item`, `.form-type-*`, `.is-danger`, `.is-warning`). For non-Drupal / standard HTML / `@ulu/frontend-vue` consumers, the canonical markup contract for a complete form field isn't fully articulated or styled uniformly.

### Areas to Review & Fill In
- **Validation states:**
  - Consistent error, warning, and **success** states (currently `error-*` and `warning-*` exist; check whether `success` / `[aria-invalid="true"]` should be supported natively alongside `.is-danger`).
  - Inline error/validation message element (e.g., `.form-theme__error`, `.form-theme__message` paired with `aria-describedby`).
- **Help / Description text:**
  - Verify `.form-theme__description` / help text styling and spacing relative to inputs and error messages.
- **Required / Optional indicators:**
  - Document and verify `.form-theme__required` (note `"required-color": "danger"` already exists in `_form.scss` line 52).
- **Disabled & Readonly states:**
  - Audit `:disabled` and `[readonly]` styling across text inputs, selects, textareas, checkboxes, radios, range, and file inputs (currently only `check-input-disabled-opacity` is explicitly configured).
- **Fieldset / Legend & Inline groups:**
  - Verify `fieldset` / `legend` spacing and modifiers, plus coordinate with the "Label-before-input modifier" Q&A in `scss-form-fixes.md`.

### Decisions Needed (Q&A)
1. Should `[aria-invalid="true"]` automatically receive error styling in `_form.scss` / `_form-theme.scss` alongside the configurable `error-selector` (`.is-danger`)?
2. Should `form.file()` style `::file-selector-button` using `button` core mixins/tokens, or dedicated `file-button-*` config keys in `_form.scss`?
3. Check alignment with `@ulu/frontend-vue` form components so class names (`.form-theme__item`, `__description`, `__error`, etc.) stay 1:1 across both repos.

---

## Verification
- Update `lib/scss/_form.demo.html` and `_form-theme` demos to showcase `range`, `file`, disabled/readonly, validation messages, required indicators, and fieldsets in both light and dark themes.
- Update SassDoc comments and `CHANGELOG.md`.
