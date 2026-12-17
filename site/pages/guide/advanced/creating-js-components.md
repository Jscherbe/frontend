---
title: Creating JS Components
weight: 20
since: "0.0.1"
---
`@ulu/frontend` provides a standardized way to create UI components using [`ComponentInitializer`](/javascript/core/component/) and [`ComponentInstance`](/javascript/core/component/). Together they handle finding elements, parsing JSON configuration, tracking live instances in a `WeakMap`, managing event listener cleanup, and dispatching consistent `ulu:*` events.

## The Component Initializer

The `ComponentInitializer` is the bridge between your HTML (`data-ulu-*` attributes) and your JavaScript component.

### 1. Setup the Initializer

Create an instance of `ComponentInitializer` for your component. Define a `type` (used for logging) and a `baseAttribute` (the data attribute to scan for).

```javascript
import { ComponentInitializer } from "@ulu/frontend";

export const initializer = new ComponentInitializer({
  type: "my-component",
  baseAttribute: "data-ulu-my-component"
});
```

### 2. Create the Init Function

Export an `init()` function that calls `initializer.init()`. Pass the created instance into `initialize(instance)` so the element is marked initialized (`data-ulu-my-component-init`) and stored in the initializer's `WeakMap` registry.

```javascript
import { MyComponent } from "./my-component-class.js";

export function init() {
  initializer.init({
    // Automatically parse the element's dataset as JSON options
    withData: true,
    // Re-run this setup when the page content changes (e.g., AJAX)
    coreEvents: ["pageModified"],
    // The setup callback runs for each new element found
    setup({ element, data, initialize }) {
      // Instantiate your class
      const instance = new MyComponent(element, data);

      // Mark initialized and register instance only if setup succeeded
      if (!instance.destroyed) {
        initialize(instance);
      }
    }
  });
}
```

## Parsing Attributes

The initializer provides helpers to generate attribute names and selectors based on your `baseAttribute`:

- `initializer.getAttribute(key)`: Returns `data-ulu-my-component-key`.
- `initializer.attributeSelector(key)`: Returns `[data-ulu-my-component-key]`.

**Example:**

```javascript
// In your component class
const contentSelector = initializer.attributeSelector("content"); // [data-ulu-my-component-content]
const contentElement = this.element.querySelector(contentSelector);
```

## Complete Example

**HTML:**
```html
<div data-ulu-counter='{ "start": 10 }'>
  <span data-ulu-counter-display></span>
  <button type="button" data-ulu-counter-btn>Increment</button>
</div>
```

**JavaScript:**
```javascript
import { ComponentInitializer, ComponentInstance } from "@ulu/frontend";

export const initializer = new ComponentInitializer({
  type: "counter",
  baseAttribute: "data-ulu-counter"
});

export class Counter extends ComponentInstance {
  static defaults = {
    start: 0
  };

  constructor(element, options = {}) {
    super({
      type: "counter",     // Event prefix -> "ulu:counter:<action>"
      name: "Counter",     // Logger prefix -> "ULU:Counter:"
      element,
      options
    });

    this.display = element?.querySelector(initializer.attributeSelector("display"));
    this.btn = element?.querySelector(initializer.attributeSelector("btn"));

    if (!element || !this.display || !this.btn) {
      this.logger.error("Missing required counter elements.");
      this.destroy();
      return;
    }

    this.count = this.options.start;
    this.update();

    // Listeners registered with this.on() are automatically removed on destroy()
    this.on(this.btn, "click", () => this.increment());
  }

  increment() {
    this.count++;
    this.update();
    // Dispatches bubbling "ulu:counter:change" on this.element
    this.emit("change", { count: this.count, instance: this });
  }

  update() {
    this.display.textContent = String(this.count);
  }
}

export function init() {
  initializer.init({
    withData: true,
    coreEvents: ["pageModified"],
    setup({ element, data, initialize }) {
      const instance = new Counter(element, data);
      if (!instance.destroyed) {
        initialize(instance);
      }
    }
  });
}
```

### Interacting With & Destroying Instances

Because `initialize(instance)` registers the `Counter` in `initializer`'s `WeakMap` and wires up automatic cleanup:

```javascript
const el = document.querySelector("[data-ulu-counter]");
const counter = initializer.getInstance(el);

counter?.increment();

// Either call cleans up listeners, removes from the WeakMap, and clears data-ulu-counter-init:
initializer.destroy(el);
// or: counter.destroy();
```
