---
intro: Styling-agnostic behavior for native HTML <dialog> elements, handling triggers, close buttons, scroll locking, outside clicks, and media pausing.
relatedScss:
  - modal
---

## How `dialog` Relates to `modal` and `modal-builder`

The `dialog` module manages the interactive lifecycle of any native `<dialog data-ulu-dialog>` element regardless of how it is styled:

1. **Standalone (`dialog` only):** Write your own `<dialog id="my-id" data-ulu-dialog>` HTML (with `.modal` classes or custom CSS) and trigger it with `<button data-ulu-dialog-trigger="my-id">`.
2. **With [`modal-builder`](/javascript/ui/modal-builder/) + [`modal`](/scss/components/collapsible/modal/):** Author a concise `<div id="my-id" data-ulu-modal-builder='{ "title": "..." }' hidden>` element. Run `modalBuilderInit()` first to wrap the content in `<dialog class="modal" data-ulu-dialog>` markup, then run `dialogInit()` to bind triggers and dialog events.

## Events

Every initialized `<dialog>` dispatches standardized bubbling `CustomEvent`s directly on the `<dialog>` element whenever its open state changes (whether opened/closed via triggers, close buttons, `Escape`, or `show()`/`showModal()`/`close()`):

- **`ulu:dialog:open`** — Fired when the dialog opens.
- **`ulu:dialog:close`** — Fired when the dialog closes.

Both events bubble (`bubbles: true`) and pass `{ dialog }` in `event.detail` (where `dialog` is the `<dialog>` `HTMLElement`), so listeners can be attached directly to the dialog or via delegation on `document` or an ancestor container.

```javascript
const dialog = document.getElementById("my-dialog");

dialog.addEventListener("ulu:dialog:open", (event) => {
  console.log("Dialog opened:", event.detail.dialog);
});

dialog.addEventListener("ulu:dialog:close", (event) => {
  console.log("Dialog closed:", event.detail.dialog);
});
```

