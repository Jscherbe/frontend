---
intro: Extends Collapsible with Floating UI positioning (data-ulu-popover-trigger and data-ulu-popover-content) for accessible dropdowns, menus, and interactive overlays.
relatedScss:
  - popover
  - menu-stack
  - tile-grid-overlay
---

## Overview

`Popover` extends [`Collapsible`](/javascript/ui/collapsible/) and integrates `@floating-ui/dom` (`createFloatingUi`) to anchor floating overlay panels to a trigger button.

- **Declarative Markup (`popoverInit`):** Pair a `<button data-ulu-popover-trigger>` with a sibling `<div class="popover" data-ulu-popover-content>` (or reference the content element by ID via `aria-controls`). Include `<span class="popover__arrow" data-ulu-popover-arrow></span>` inside the popover for automatic arrow positioning.
- **Configuration:** Pass [`Collapsible`](/javascript/ui/collapsible/) options (`focusoutCloses`, `clickOutsideCloses`, `escapeCloses`) and Floating UI options (`floating: { placement: "bottom-end", strategy: "fixed" }`) via JSON on `data-ulu-popover-trigger`.

