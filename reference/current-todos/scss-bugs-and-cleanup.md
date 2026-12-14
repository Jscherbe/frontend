# SCSS Bugs & Cleanup

Concrete bugs, typos, and unfinished fixes identified from old todos against the current SCSS codebase.

## Tasks

- **Add base `dialog` color/background reset** (`reference/todos/scss.todo`)
  - File: `lib/scss/base/_elements.scss`
  - Issue: No base `dialog` rule exists (`color: inherit; background-color: transparent;`), so browsers apply default dialog text color (e.g. black).

- **Fix `table-scroller` comma-separated margin** (`reference/todos/scss.todo`)
  - File: `lib/scss/components/layout/_table-scroller.scss` (line 19)
  - Issue: `"margin" : (1em, 0)` outputs a comma-separated list instead of space-separated `(1em 0)`.

- **Fix `definition-list` inline separators & `term-color` typo** (`reference/todos/project.todo`, bonus bug)
  - File: `lib/scss/components/lists/_definition-list.scss` (lines 109, 132–137)
  - Issue:
    - `inline-description-separator` is still on `dd + dd::before` instead of `::after`.
    - Line 109 has `font-weight: color.get(get("term-color"));` (should be `color:`).

- **Fix `panel` `margin-bottom` and `background-color`** (`reference/todos/scss.todo`)
  - File: `lib/scss/components/layout/_panel.scss` (lines 42, 167–175)
  - Issue:
    - `"margin-bottom": 1.5em` is defined in `$config` but never output in the ruleset.
    - Line 171 outputs `background-color: get("background-color")` without `color.get()`.
    - Optional follow-ups from todo: split `border` into separate properties, improve default breakpoints, and decide on `border-top` vs `rule-top` naming.

- **Update `sticky-list` dark background context default** (`reference/todos/scss.todo`)
  - File: `lib/scss/components/lists/_sticky-list.scss` (line 57)
  - Issue: Still defaults `"selector": ".background-dark"` instead of `".theme-dark"`.

- **Add `box-shadow-hover` to `button` default state** (`reference/todos/project.todo`)
  - File: `lib/scss/_button.scss` (lines 55–88, 243–249)
  - Issue: `$config` has `"box-shadow"` but no `"box-shadow-hover"`, and `@mixin default()` does not set `box-shadow` on hover/focus-visible (even though `style-styles-hover()` at line 352 supports it).

- **Output `.line-height-densest` helper class** (`reference/todos/project.todo`)
  - Files: `lib/scss/_typography.scss` (line 62), `lib/scss/helpers/_typography.scss` (lines 81–82)
  - Issue: `"line-height-densest": 1.1` is defined in core typography, but `helpers/_typography.scss` only outputs `.line-height-dense` and `.line-height-spaced`.

- **Replace remaining single-colon pseudo-elements (`:before` -> `::before`)** (`reference/todos/scss.todo`)
  - Files:
    - `lib/scss/components/feedback/_progress-bar.scss` (lines 182, 227)
    - `lib/scss/components/elements/_badge-stack.scss` (line 63)
    - Comments/docs in `lib/scss/_utils.scss` (lines 386, 390) and `lib/scss/_element.scss` (lines 388, 422)

- **Fix mismatched module error names & missing `@use "sass:map"`** (`reference/todos/scss.todo`, bonus bug)
  - Files:
    - `lib/scss/components/navigation/_pager.scss` (line 90: `"card [config]"`)
    - `lib/scss/components/navigation/_nav-strip.scss` (line 68: `"card [config]"`)
    - `lib/scss/components/navigation/_skip-link.scss` (line 56: `"button-verbose [config]"`; **also line 47 calls `map.merge()` without `@use "sass:map"`**)
    - `lib/scss/base/_elements.scss` (line 44: `"element [config]"`)
    - `lib/scss/components/feedback/_placeholder-block.scss` (line 84: `"placeholder [config]"`)

- **Fix `flipcard` padding calculation for shorthand lists** (`reference/todos/scss.todo`)
  - File: `lib/scss/components/collapsible/_flipcard.scss` (lines 219, 299–300, 309–310, 321)
  - Issue: Uses raw `get("padding")` in `calc()` and `-get("padding")`, which breaks when a multi-value shorthand list is passed; should use `utils.get-spacing()`.

- **Add missing `@prop` config SassDoc** (`reference/todos/scss.todo`)
  - Files:
    - `lib/scss/_form.scss` (lines 25–113) / `lib/scss/components/forms/_form-theme.scss`
    - `lib/scss/components/navigation/_skip-link.scss` (lines 30–39)
    - `lib/scss/components/feedback/_spoke-spinner.scss` (lines 13–23)
    - `lib/scss/components/elements/_tile-grid-overlay.scss` (lines 15–27)
