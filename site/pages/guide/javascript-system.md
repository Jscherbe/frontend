---
title: JavaScript System
weight: 38
since: "0.8.0"
---
The JavaScript layer of `@ulu/frontend` is **styling-agnostic**: behaviors bind via `data-ulu-*` attributes rather than CSS classes, and all exports are imported from the single `@ulu/frontend` entry point.

## 1. Declarative `init()` Workflow

Most UI modules export a `<module>Init()` function (powered by [`ComponentInitializer`](/javascript/core/component/)) that scans the DOM for matching `data-ulu-*` attributes and attaches behavior:

```javascript
import { dialogInit, tabsInit } from "@ulu/frontend";

dialogInit();
tabsInit();
```

Each initializer is idempotent (marks initialized elements so they are never double-bound) and automatically re-scans whenever the `pageModified` core event fires.

Pass per-element options as JSON inside the data attribute:

```html
<div class="tabs__tablist" role="tablist" data-ulu-tablist='{ "equalHeights": true }'>
  ...
</div>
```

## 2. Accessing & Destroying Initialized Instances

Every declarative module exports its [`ComponentInitializer`](/javascript/core/component/) as `<module>Initializer` (for example, `tabsInitializer`, `drilldownInitializer`, `popoverInitializer`, `dialogInitializer`). Use it to look up active instances or cleanly tear them down before replacing DOM content:

```javascript
import { tabsInitializer, dispatchCoreEvent } from "@ulu/frontend";

// Look up an instance by its DOM element
const tabs = tabsInitializer.getInstance(document.querySelector("#product-tabs"));
tabs?.activateById("tab-specs");

// Tear down all instances inside a container before swapping HTML
const container = document.querySelector("#ajax-region");
tabsInitializer.destroyAll(container);
container.innerHTML = newHtml;
dispatchCoreEvent("pageModified", container);
```

Instances are stored in a per-module `WeakMap` (zero memory leaks when DOM nodes are removed) and are completely tree-shakeable.

## 3. Programmatic Class Instantiation & Module Defaults

For dynamic UI or custom integrations, import the underlying class directly (all stateful UI classes extend [`ComponentInstance`](/javascript/core/component/), providing a consistent `destroy()` method and `ulu:<type>:<action>` events) or override module-level defaults with `<module>SetDefaults()`:

```javascript
import { Tooltip, dialogSetDefaults } from "@ulu/frontend";

// Change default options for all dialogs
dialogSetDefaults({ clickOutsideCloses: true });

// Or instantiate a class directly
const tooltip = new Tooltip({ trigger: document.querySelector("#help-btn") }, {
  content: "Contextual help text"
});

// Clean up listeners and DOM when no longer needed
tooltip.destroy();
```

## 4. Global Settings (`settings`)

Shared library defaults (such as generated icon classes for close/prev/next buttons) are managed through [`settings`](/javascript/core/settings/):

```javascript
import { updateSettings } from "@ulu/frontend";

updateSettings({
  iconClassClose: "fa-solid fa-xmark",
  iconClassNext: "fa-solid fa-chevron-right",
  iconClassPrev: "fa-solid fa-chevron-left"
});
```

## 5. Core Lifecycle Events (`events`)

The [`events`](/javascript/core/events/) module coordinates DOM updates and layout recalculations across components:

- **`pageModified`:** Dispatch after injecting new HTML (via `fetch`, HTMX, or client-side rendering) so active initializers automatically bind new elements:
  ```javascript
  import { dispatchCoreEvent } from "@ulu/frontend";

  container.innerHTML = newHtml;
  dispatchCoreEvent("pageModified", container);
  ```
- **`pageResized`:** Debounced window resize event used by layout-aware components (`TabManager`, `OverflowScroller`, `Breakpoints`).

---

**Next:** [Advanced Guides &rarr;](/guide/advanced/)
