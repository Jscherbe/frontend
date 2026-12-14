# HTML Popover API Support for `popover.js`

Dedicated feature task (needs Q/A on API shape, fallback behavior, and browser/modal testing).

## Source Todos
- `reference/todos/project.todo` (JS Updates > Popover API, Long Term > Popovers)

## Files Located
- `lib/js/ui/popover.js`
- `lib/js/ui/collapsible.js`
- `lib/js/utils/floating-ui.js`
- `lib/scss/components/collapsible/_popover.scss`

## What Needs to Be Done / Decided
- Evaluate browser support, polyfill needs, and known quirks (e.g. iOS click-outside close behavior, popovers inside `<dialog>` modals / top-layer stacking).
- Add opt-in / toggleable `usePopoverApi` option (so users can selectively disable it even when the browser supports the API), falling back to the existing implementation when disabled or unsupported.
- Keep existing CSS classes and public API intact where possible (and preserve/deprecate old behavior cleanly if needed).
- Verify accessibility attributes and keyboard interactions when using the native Popover API.
