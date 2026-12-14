# Breakpoint Order Custom Property (SCSS + JS)

Cross-cutting feature so `BreakpointManager` can automatically read breakpoint order from CSS instead of requiring duplicate JS configuration.

## Source Todos
- `reference/todos/js.todo` (Breakpoint Manager `customPropertyOrder`)
- `reference/todos/scss.todo` (Add breakpoint order property and setup script to grab it)

## Files Located
- `lib/scss/_breakpoint.scss`
- `lib/scss/_cssvar.scss` (lines 142–176)
- `lib/js/ui/breakpoints.js`

## What Needs to Be Done
- Emit a CSS custom property containing the ordered breakpoint names from SCSS (`_cssvar.scss` / `_breakpoint.scss`).
- Add a `customPropertyOrder` config option to `BreakpointManager` (`lib/js/ui/breakpoints.js`) that parses the comma-separated list (split + trim).
- Keep backwards compatibility:
  - If the user explicitly passes `order`, use their passed `order`.
  - Otherwise, if `customPropertyOrder` resolves a value from CSS, use that.
  - Otherwise, fall back to the default `order`.
