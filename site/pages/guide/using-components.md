---
title: "Workflow: Using Components"
weight: 40
---
This guide walks through the end-to-step process of adding a component to your project using the **Dialog** component as an example.

## Step 1: HTML Structure

First, create the markup. Remember, @ulu/frontend uses **data attributes** to define behavior.

For a Dialog, we use:
-   `data-ulu-dialog`: The container (must be a `<dialog>` element).
-   `data-ulu-dialog-close`: A button inside the dialog that triggers closing.
-   **Trigger:** A separate button with `data-ulu-dialog-trigger="ID_OF_DIALOG"`.

```html
<!-- The Trigger -->
<button type="button" class="button" data-ulu-dialog-trigger="my-dialog">
  Open Dialog
</button>

<!-- The Dialog -->
<dialog id="my-dialog" class="modal" data-ulu-dialog>
  <div class="modal__header">
    <h2 class="modal__title">Dialog Title</h2>
    <button type="button" class="modal__close button--icon" aria-label="Close" data-ulu-dialog-close>
      <span class="css-icon css-icon--close"></span>
    </button>
  </div>
  <div class="modal__body">
    <p>This is the content of the dialog.</p>
  </div>
  <div class="modal__footer">
    <button type="button" class="button" data-ulu-dialog-close>Close</button>
  </div>
</dialog>
```

*Note: The JS automatically handles accessibility (aria-modal, focus trapping via native dialog behavior) and click-outside-to-close logic.*

## Step 2: SCSS Configuration & Output

Ensure the component's styles are configured and output in your SCSS. In the library, the **Dialog** behavior is typically paired with the **Modal** component styles.

**1. Configure (Optional):**
In your config file (e.g., `src/scss/config/_modal.scss`):

```scss
@use "@ulu/frontend/scss" as ulu;

@include ulu.component-modal-set((
  "background-color": "white",
  "border-radius": "border-radius-large", // Uses element config
  "width": 40rem
));
```

**2. Output:**
Ensure the component styles are included in your main stylesheet.

```scss
// src/scss/styles.scss
@use "ulu";

@include ulu.component-styles(); 
// Or specifically: @include ulu.component-modal-styles();
```

## Step 3: JavaScript Initialization

Finally, import and initialize the component in your JavaScript entry point.

```javascript
// src/main.js
import { dialogInit } from "@ulu/frontend";

// Initialize all dialogs and triggers on the page
dialogInit();
```

## Understanding the SCSS & JavaScript Relationship

In `@ulu/frontend`, **SCSS components** and **JavaScript modules** do not have a rigid 1-to-1 mapping. Instead, the library acts as a composable toolkit where visual styles (CSS classes) and interactive behaviors (`data-ulu-*` attributes) can be mixed and matched à la carte:

- **One SCSS Component with Multiple JS Behaviors:** The [`modal`](/sass/components/collapsible/modal/) SCSS component styles `<dialog class="modal">`, while its behavior can be driven by [`dialog`](/javascript/ui/dialog/) (`data-ulu-dialog`) alone, simplified with [`modal-builder`](/javascript/ui/modal-builder/) (`data-ulu-modal-builder`), or generated dynamically with [`programmatic-modal`](/javascript/ui/programmatic-modal/).
- **General-Purpose JS Behaviors Used Across Many Components:**
  - [`proxy-click`](/javascript/ui/proxy-click/) (`data-ulu-proxy-click`) makes an entire container clickable by forwarding clicks to an inner link—used on [`card`](/sass/components/elements/card/), [`card-grid`](/sass/components/elements/card-grid/), [`data-list`](/sass/components/lists/data-list/), and custom layouts.
  - [`details-group`](/javascript/ui/details-group/) (`data-ulu-details-group`) coordinates exclusive open/close behavior across native `<details>` elements (such as [`accordion`](/sass/components/collapsible/accordion/)).
  - [`collapsible`](/javascript/ui/collapsible/) (`Collapsible`) provides accessible disclosure state management for custom dropdowns, drawers, and [`popover`](/javascript/ui/popover/).
- **Pure CSS Components:** Most visual components (`button`, `badge`, `callout`, `rail`, `hero`, `data-table`) require zero JavaScript.

Whenever an SCSS component demo uses a JavaScript behavior, its documentation page automatically displays a **Paired JavaScript Behaviors** summary at the top of the page (and badges on individual demos) showing the exact `data-ulu-*` attributes and `@ulu/frontend` imports required.
