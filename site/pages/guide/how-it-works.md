---
title: How It Works
weight: 20
since: "0.0.1"
---
`@ulu/frontend` separates **visual presentation (SCSS)** from **interactive behavior (JavaScript)** and emits no CSS until you ask for it. This guide walks through adding an interactive component end-to-end using the **[Modal](/scss/components/collapsible/modal/)** component and **[Dialog](/javascript/ui/dialog/)** behavior.

## 1. HTML Markup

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

## 2. SCSS Configuration & Output

Configure optional component tokens with `set()` before outputting styles:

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

## 3. JavaScript Initialization

Import and call `dialogInit()` once in your application entry point:

```javascript
import { dialogInit } from "@ulu/frontend";

dialogInit();
```

## The Four SCSS Layers {#the-four-layers}

If you import `@use "@ulu/frontend/scss/stylesheets/full"`, everything is output for you automatically in the right order. When you customize output order or exclude unused modules, it helps to know how the Sass library is stacked:

| Order | Layer | Hub Prefix | Role in the Cascade |
| :--- | :--- | :--- | :--- |
| 1 | **[Core](/scss/core/)** | `ulu.<module>-*` | Configuration maps, design tokens, functions &amp; mixins. Outputs **no CSS** on its own. |
| 2 | **[Base](/scss/base/)** | `ulu.base-*` | Emitted at the **top** of the stylesheet (resets, `:root`, themes, default elements, `.h1`&ndash;`.h6`, `.container*`) so components can override them cleanly. |
| 3 | **[Components](/scss/components/)** | `ulu.component-*` | Emitted in the **middle** (`.button`, `.card`, `.modal`, `.tabs`, etc.). |
| 4 | **[Helpers](/scss/helpers/)** | `ulu.helper-*` | Emitted at the **bottom** (`.type-*`, `.margin-*`, `.color-*`, `.hidden-*`, `.no-print`) so single-purpose utilities naturally override base and component rules. |

## How SCSS Components & JS Behaviors Connect

SCSS components and JavaScript modules have an intentional many-to-many relationship so you can mix and match à la carte:

- **One SCSS Component, Multiple JS Options:** [`modal`](/scss/components/collapsible/modal/) styles `<dialog class="modal">`, which can be controlled with [`dialog`](/javascript/ui/dialog/) (`data-ulu-dialog`), auto-wrapped with [`modal-builder`](/javascript/ui/modal-builder/) (`data-ulu-modal-builder`), or spawned on demand with [`programmatic-modal`](/javascript/ui/programmatic-modal/).
- **General-Purpose JS Behaviors Across Multiple Components:**
  - [`proxy-click`](/javascript/ui/proxy-click/) (`data-ulu-proxy-click`) forwards container clicks to a primary link inside [`card`](/scss/components/elements/card/), [`card-grid`](/scss/components/elements/card-grid/), [`data-list`](/scss/components/lists/data-list/), or custom rows.
  - [`details-group`](/javascript/ui/details-group/) (`data-ulu-details-group`) coordinates exclusive open/close state across native `<details>` lists like [`accordion`](/scss/components/collapsible/accordion/).
  - [`collapsible`](/javascript/ui/collapsible/) (`Collapsible`) powers accessible disclosure triggers/panels used by [`popover`](/javascript/ui/popover/) and custom drawers.
- **CSS-Only Components:** Most visual components (`button`, `badge`, `callout`, `rail`, `hero`, `data-table`) require no JavaScript.

---

**Next:** [Config & Theming &rarr;](/guide/theming/)

