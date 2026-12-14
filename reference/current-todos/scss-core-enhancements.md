# SCSS Core Enhancements

Core SCSS DX improvements, API consistency, and architectural decisions (likely needs Q/A on breaking changes vs backwards compatibility).

## Tasks

- **DX typo warnings on unknown keys in `set()` mixins** (`reference/todos/scss.todo`)
  - Files: `lib/scss/_utils.scss` and module `set()` mixins across `lib/scss/`
  - Issue: `set()` mixins currently use raw `map.merge()` without validating keys against `$config`. Add a configurable helper that warns on unknown keys (with opt-out and wildcard support for dynamic keys like `box-shadow-*` / `font-weight-*`).

- **Recursive palette lookup in `color.get()`** (`reference/todos/project.todo`)
  - File: `lib/scss/_color.scss` (lines 112–129)
  - Issue: If a palette entry's value is another palette key string, `color.get()` does a single lookup and does not recursively resolve it.

- **Passthrough for non-unitless values in `units.get()`** (`reference/todos/scss.todo`)
  - File: `lib/scss/_units.scss` (lines 44–49)
  - Issue: Any non-string value is multiplied by `get("default")`; consider passing through values that already have units (like `color.get()` passes through raw colors).

- **Passthrough for raw unit values in `typography.size()`** (`reference/todos/scss.todo`)
  - File: `lib/scss/_typography.scss` (lines 328–334)
  - Issue: Only accepts preset name strings or maps; passing through raw CSS length values would make `font-size` / `type-size` config more flexible.

- **Define `$rule-styles` as maps instead of border shorthand strings** (`reference/todos/project.todo`)
  - File: `lib/scss/_element.scss` (lines 92–96)
  - Issue: Rule styles currently hardcode border shorthands (e.g. `1px solid color.get("rule")`), requiring manual resets when changing colors.

- **Default light & dark theme tokens** (`reference/todos/scss.todo`)
  - File: `lib/scss/_themes.scss` (line 31)
  - Issue: `$tokens` is empty (`()`) by default; consider shipping default light/dark tokens so users (and the docs site) need less boilerplate.

- **Logical spacing properties (`margin-inline` / `padding-block`)** (`reference/todos/scss.todo`)
  - Files: `lib/scss/_button.scss`, `lib/scss/_utils.scss`, and component spacing usage
  - Idea: Convert shorthand spacing internally via `utils.get-spacing()` to logical properties to support `writing-mode`.

## Items Needing Q/A / Breaking Change Decisions

- **`button` core defaults** (`reference/todos/scss.todo`)
  - File: `lib/scss/_button.scss` (lines 77, 243–249)
  - Decisions: Should default `font-size` change from `"base"` to `null` (inherit)? Should default button styles omit hover styles?

- **Legacy `color.$contexts` vs `themes` / surfaces** (`reference/todos/scss.todo`, `reference/todos/project.todo`)
  - Files: `lib/scss/_color.scss` (lines 75–86), `lib/scss/_themes.scss`
  - Decision: Now that `_themes.scss` exists, should `color.$contexts` be deprecated or replaced, and is a "surfaces" concept still wanted?

- **Linear gradients through color module** (`reference/todos/scss.todo`)
  - File: `lib/scss/_color.scss`
  - Decision: Worth allowing gradients through `color.get()` and switching `background-color` to `background` where needed?
