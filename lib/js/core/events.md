---
intro: Global custom event bus coordinating component initialization on dynamic DOM updates (pageModified) and debounced viewport resize recalculations (pageResized).
---

## Core Lifecycle Events

`@ulu/frontend` uses a lightweight custom event system on `document` so UI modules stay decoupled from your application's routing or AJAX layer:

- **`pageModified`:** Dispatched via `dispatchCoreEvent("pageModified", container)` whenever new HTML is injected into the DOM (for example, after a `fetch` request or client-side route change). All active [`ComponentInitializer`](/javascript/core/component/) listeners automatically scan and initialize new `[data-ulu-*]` elements.
- **`pageResized`:** Automatically dispatched on debounced window `resize` events so layout-sensitive components (such as [`TabManager`](/javascript/ui/tab-manager/), [`BreakpointManager`](/javascript/ui/breakpoints/), and [`OverflowScroller`](/javascript/ui/overflow-scroller/)) can recalculate dimensions without binding redundant `window` listeners.

