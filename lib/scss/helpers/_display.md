---
intro: Outputs CSS display utilities (.display-*), screen-reader-accessible visibility classes (.hidden-visually*), and responsive breakpoint hiding (.hidden-min-*, .hidden-max-*).
---

## Display & Visibility Helper Reference

`ulu.helper-display-styles()` outputs display mode utilities, accessible visually-hidden helpers, and breakpoint-scoped visibility classes:

| Category | Classes | Description |
| :--- | :--- | :--- |
| **Display Modes** | `.display-block`, `.display-flex`, `.display-inline-flex`, `.display-inline`, `.display-inline-block`, `.display-inline-all` | Sets the `display` property (`.display-inline-all` forces `display: inline` on all descendants). |
| **Hidden** | `.hidden`, `.display-none` | Hides elements completely from both visual rendering and assistive technologies (`display: none !important`). |
| **Accessible Visually Hidden** | `.hidden-visually`, `.hidden-visually-focusable` | Visually hides content while keeping it accessible to screen readers. `.hidden-visually-focusable` becomes visible when focused via keyboard (ideal for skip links). |
| **Breakpoint Visibility** | `.hidden-min-{breakpoint}`, `.hidden-max-{breakpoint}` | Generated automatically for every key in [`breakpoint.$sizes`](/foundations/core/breakpoint/) (e.g., `.hidden-min-medium`, `.hidden-max-small`) to hide elements above or below a breakpoint. |

