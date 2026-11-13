---
intro: Styles for accessible modal dialogs, slide-out drawers, panels, and fullscreen overlays built on the native HTML <dialog> element.
relatedJs:
  - dialog
  - modal-builder
  - programmatic-modal
---

## Architecture: Styling vs. Behavior

The `.modal` SCSS component provides the visual layout, positioning (center, left/right sidebars, top/bottom drawers, fullscreen), transitions, and responsive iframe sizing for `<dialog class="modal">` elements.

Interactive behavior is intentionally decoupled into composable JavaScript modules triggered via `data-ulu-*` attributes:

- **[`dialog`](/javascript/ui/dialog/) (`dialogInit`):** Manages opening/closing `<dialog data-ulu-dialog>` elements via `data-ulu-dialog-trigger="[id]"` and `data-ulu-dialog-close`, scroll-locking, outside-click dismissal, and pausing embedded videos on close.
- **[`modal-builder`](/javascript/ui/modal-builder/) (`modalBuilderInit`):** Transforms a simple content `<div data-ulu-modal-builder='{ ... }' hidden>` into a complete `<dialog class="modal" data-ulu-dialog>` structure (generating the header, close button, body wrapper, optional resizer handle, and footer) before `dialogInit` activates it.
- **[`programmatic-modal`](/javascript/ui/programmatic-modal/) (`ProgrammaticModalManager`):** Creates and opens modals dynamically from JavaScript without pre-existing dialog markup in the DOM.

