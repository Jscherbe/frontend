# SCSS `data-grid` Refactor to `gap`

Independent task to modernize `data-grid` away from negative margins, floats, and `clearfix`.

## Source Todos
- `reference/todos/scss.todo` (Data Grid section)
- `reference/todos/project.todo` (Remove `clearfix` from outputted styles)

## Files Located
- `lib/scss/components/layout/_data-grid.scss` (lines 171, 396–407)
- `lib/scss/_layout.scss` (line 333, `@mixin clearfix()`)
- `lib/scss/components/layout/_data-grid.demo.html`

## What Needs to Be Done / Decided
- Refactor `data-grid` from negative margins + padding + `float: left` + `layout.clearfix()` to flexbox `gap`.
- Decide whether to deprecate the current module (e.g. move to `lib/scss/deprecated/`) or replace in place and document browser support.
- Update column rules (`align-to-gutter`) and row rules to work with gutter breakpoints and gutter scales (consider making optional so unused CSS can be omitted).
- Explore flexbox layout options enabled by the simpler `gap` structure (e.g. columns that fill).
- Once `data-grid` no longer uses `layout.clearfix()`, remove `clearfix` from outputted styles.
- *(Note: `data-grid-init` fade-in hiding rules until ready is already implemented at `_data-grid.scss` lines 38, 50, 225–232, 599–608.)*
