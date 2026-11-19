---
title: "Workflow: Using Components"
weight: 40
---
This guide walks through the end-to-end process of adding an interactive component—using the **[Modal](/sass/components/collapsible/modal/)** SCSS component and **[Dialog](/javascript/ui/dialog/)** JS behavior as an example.

## Step 1: HTML Structure

Combine visual classes (`.modal`) with behavioral `data-ulu-*` attributes (`data-ulu-dialog`, `data-ulu-dialog-trigger`, `data-ulu-dialog-close`):

```html
<button type="button" class="button" data-ulu-dialog-trigger="my-dialog">
  Open Dialog
</button>

<dialog id="my-dialog" class="modal" data-ulu-dialog>
  <div class="modal__header">
    <h2 class="modal__title">Dialog Title</h2>
    <button type="button" class="modal__close button--icon" aria-label="Close" data-ulu-dialog-close>
      <span class="css-icon css-icon--close"></span>
    </button>
  </div>
  <div class="modal__body">
    <p>Dialog body content.</p>
  </div>
  <div class="modal__footer">
    <button type="button" class="button" data-ulu-dialog-close>Close</button>
  </div>
</dialog>
```

## Step 2: SCSS Configuration & Output

Configure optional component tokens in your config partial and ensure component styles are output:

```scss
// src/scss/config/_components.scss
@use "@ulu/frontend/scss" as ulu;

@include ulu.component-modal-set((
  "background-color": ulu.cssvar-use("color-background"),
  "default-width": 40rem
));
```

```scss
// src/scss/styles.scss
@use "ulu";
@use "@ulu/frontend/scss/stylesheets/component-styles";
// Or single component only: @include ulu.component-modal-styles();
```

## Step 3: JavaScript Initialization

Import and call `dialogInit()` in your application entry point:

```javascript
import { dialogInit } from "@ulu/frontend";

dialogInit();
```

---

## How SCSS Components & JS Behaviors Map Together

In `@ulu/frontend`, **SCSS components** and **JavaScript modules** are intentionally decoupled (`M:N` relationship) so you can mix and match styles and behaviors à la carte:

- **One SCSS Component, Multiple JS Options:** [`modal`](/sass/components/collapsible/modal/) styles `<dialog class="modal">`, which can be controlled manually with [`dialog`](/javascript/ui/dialog/) (`data-ulu-dialog`), auto-wrapped with [`modal-builder`](/javascript/ui/modal-builder/) (`data-ulu-modal-builder`), or spawned on demand with [`programmatic-modal`](/javascript/ui/programmatic-modal/).
- **General-Purpose JS Behaviors Across Multiple Components:**
  - [`proxy-click`](/javascript/ui/proxy-click/) (`data-ulu-proxy-click`) forwards container clicks to a primary link inside [`card`](/sass/components/elements/card/), [`card-grid`](/sass/components/elements/card-grid/), [`data-list`](/sass/components/lists/data-list/), or custom rows.
  - [`details-group`](/javascript/ui/details-group/) (`data-ulu-details-group`) coordinates exclusive open/close state across native `<details>` lists like [`accordion`](/sass/components/collapsible/accordion/).
  - [`collapsible`](/javascript/ui/collapsible/) (`Collapsible`) powers accessible disclosure triggers/panels used by [`popover`](/javascript/ui/popover/) and custom drawers.
- **CSS-Only Components:** Most visual components (`button`, `badge`, `callout`, `rail`, `hero`, `data-table`) require no JavaScript.
