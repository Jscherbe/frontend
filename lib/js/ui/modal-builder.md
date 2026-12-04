---
intro: Transforms declarative [data-ulu-modal-builder] elements into complete <dialog class="modal" data-ulu-dialog> structures with headers, close buttons, footers, resizers, and auto-sized iframes.
relatedScss:
  - modal
---

## Overview & Initialization Order

Instead of writing repetitive `<dialog class="modal">` boilerplate for every modal on a page, author a simple `<div id="my-modal" data-ulu-modal-builder='{ "title": "Settings" }' hidden>` element containing only your body markup.

**Important:** Always call `modalBuilderInit()` **before** `dialogInit()`:
```javascript
import { modalBuilderInit, dialogInit } from "@ulu/frontend";

modalBuilderInit();
dialogInit();
```
`modalBuilderInit()` replaces each `[data-ulu-modal-builder]` element with a full `<dialog class="modal" data-ulu-dialog>` element so that `dialogInit()` can immediately bind triggers (`data-ulu-dialog-trigger="my-modal"`), close buttons (`data-ulu-dialog-close`), and dialog events.

## Events

Because built modals are managed by the [`dialog`](/javascript/ui/dialog/) module, they automatically emit `ulu:dialog:open` and `ulu:dialog:close` (bubbling `CustomEvent`s with `event.detail.dialog`) whenever opened or closed.

```javascript
document.addEventListener("ulu:dialog:close", (event) => {
  if (event.detail.dialog.id === "my-modal") {
    // Reset nested UI state when the modal closes
  }
});
```

