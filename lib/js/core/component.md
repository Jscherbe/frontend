---
intro: Core ComponentInitializer and ComponentInstance classes that standardize how UI modules discover, initialize, track, and cleanly destroy data-ulu-* DOM components.
---

## Architecture & Design Philosophy

`@ulu/frontend` intentionally splits component management into two decoupled, tree-shakeable primitives instead of a single monolithic global registry:

- **`ComponentInitializer`** owns **declarative DOM discovery and per-module instance tracking** (`data-ulu-*` attributes, JSON config parsing, `pageModified` re-scanning, and a `WeakMap`-backed instance registry).
- **`ComponentInstance`** owns **individual widget lifecycle mechanics** (option merging, leveled logging, `AbortController`-backed event cleanup, custom cleanup hooks, `ulu:<type>:<action>` event dispatching, and idempotent `destroy()`).

Because each module owns its own `ComponentInitializer` and classes do not depend on `ComponentInitializer`:
- **Tree-shaking stays intact:** Unused UI modules are dropped completely by bundlers, and standalone classes (such as `TabManager`, `Collapsible`, or `OverflowScroller`) can be used directly in custom JavaScript or companion frameworks without pulling in declarative DOM-scanning code.
- **No forced class boilerplate:** Lightweight DOM enhancers (like `dialog`, `details-group`, or `proxy-click`) can stay plain functions returning `{ destroy }` and still participate in the exact same `getInstance()` / `destroy()` / `destroyAll()` API.
- **Memory-safe by default:** Instances are stored in a `WeakMap` keyed by their DOM element, so elements removed from the DOM are garbage-collected automatically.

---

## Working With Initialized Instances

Every declarative UI module exports its `ComponentInitializer` as `<module>Initializer` (for example, `tabsInitializer`, `drilldownInitializer`, `popoverInitializer`, `dialogInitializer`). Use it whenever you need to interact with or tear down declaratively initialized components:

```javascript
import {
  tabsInit,
  tabsInitializer,
  dispatchCoreEvent
} from "@ulu/frontend";

// 1. Initialize all [data-ulu-tablist] elements in the document
tabsInit();

// 2. Grab a specific instance from its DOM element
const tablistEl = document.querySelector("#product-tabs");
const tabs = tabsInitializer.getInstance(tablistEl);
tabs?.activateById("tab-specs");

// 3. Get all live instances within a container (defaults to document)
const section = document.querySelector("#dynamic-section");
const sectionTabs = tabsInitializer.getInstances(section);

// 4. Clean teardown before an AJAX / HTMX / partial DOM swap
tabsInitializer.destroyAll(section);
section.innerHTML = newHtml;
dispatchCoreEvent("pageModified", section);
```

### Bidirectional Cleanup

When a `ComponentInstance` subclass is registered via `initialize(instance)`, `ComponentInitializer` automatically attaches a cleanup callback to that instance. Calling **either** teardown path keeps everything in sync:

- `tabsInitializer.destroy(el)` → removes `el` from the `WeakMap`, removes `data-ulu-tablist-init`, and calls `instance.destroy()`.
- `instance.destroy()` → aborts all listeners attached via `this.on()`, runs registered cleanups, removes `el` from the `WeakMap`, and removes `data-ulu-tablist-init` so the element can be re-initialized later.

---

## Building a Custom Component

### 1. Class-Based Component (`ComponentInstance` + `ComponentInitializer`)

Extend `ComponentInstance` for stateful components so options, logging, event listeners, custom events, and teardown are handled consistently:

```javascript
import { ComponentInitializer, ComponentInstance } from "@ulu/frontend";

export const initializer = new ComponentInitializer({
  type: "counter",
  baseAttribute: "data-ulu-counter"
});

export class Counter extends ComponentInstance {
  static defaults = {
    step: 1
  };

  constructor(element, options = {}) {
    super({
      type: "counter",     // Event prefix -> "ulu:counter:<action>"
      name: "Counter",     // Logger prefix -> "ULU:Counter:"
      element,
      options
    });

    if (!element) {
      this.logger.error("Missing required element.");
      this.destroy();
      return;
    }

    this.count = 0;

    // Listeners attached via this.on() are removed automatically on destroy()
    this.on(this.element, "click", () => this.increment());

    // Register any custom teardown (observers, timers, third-party libraries)
    const timer = setInterval(() => this.logger.debug("tick"), 5000);
    this.addCleanup(() => clearInterval(timer));
  }

  increment() {
    this.count += this.options.step;
    this.element.textContent = String(this.count);
    // Dispatches bubbling "ulu:counter:change" on this.element
    this.emit("change", { count: this.count, instance: this });
  }
}

export function init() {
  initializer.init({
    withData: true,
    coreEvents: ["pageModified"],
    setup({ element, data, initialize }) {
      const instance = new Counter(element, data);
      // Only mark initialized and register if construction succeeded
      if (!instance.destroyed) {
        initialize(instance);
      }
    }
  });
}
```

### 2. Lightweight Functional or Async Setups

`ComponentInitializer` does not require a `ComponentInstance` subclass:

```javascript
// Functional component returning a plain { destroy } handle
initializer.init({
  withData: true,
  coreEvents: ["pageModified"],
  setup({ element, data, initialize }) {
    const onClick = () => console.log("Clicked", data);
    element.addEventListener("click", onClick);
    initialize({
      destroy() {
        element.removeEventListener("click", onClick);
      }
    });
  }
});

// Async / lazy-loaded setup (rejected promises are caught and logged per element)
initializer.init({
  withData: true,
  coreEvents: ["pageModified"],
  async setup({ element, data, initialize }) {
    const { HeavyWidget } = await import("./heavy-widget.js");
    const instance = new HeavyWidget(element, data);
    if (!instance.destroyed) {
      initialize(instance);
    }
  }
});
```

- Call `initialize()` with no arguments for stateless DOM enhancers (marks `[baseAttribute]-init` without storing an instance).
- Call `initialize(instance)` to both mark `[baseAttribute]-init` and register the instance in the `WeakMap`.
- Errors thrown (or rejected promises returned) inside `setup()` or `update()` are caught per element and logged via `initializer.logError()`, so one malformed element never aborts initialization for the rest of the page.
- Calling `init()` multiple times will not stack duplicate `coreEvents` listeners; call `initializer.removeListeners()` to detach them.
