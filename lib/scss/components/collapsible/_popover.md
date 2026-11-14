---
intro: Floating overlay containers and optional positioning arrows for menus, dropdowns, and tooltips, powered by Floating UI and the popover or tooltip JavaScript modules.
relatedJs:
  - popover
  - tooltip
  - collapsible
---

## Architecture: One Stylesheet, Two Behavioral Patterns

The `.popover` SCSS module provides the visual container (`.popover`), optional directional pointer arrow (`.popover__arrow`), and size/padding modifiers (`.popover--large`, `.popover--no-padding`, `.popover--fit`, `.popover--tooltip`, `.popover--fixed`) used by two distinct JavaScript modules:

1. **Interactive Popovers ([`popover`](/javascript/ui/popover/) — `popoverInit`):**
   - Triggered by `[data-ulu-popover-trigger]` paired with a sibling or `aria-controls`-referenced `[data-ulu-popover-content]` container.
   - Extends [`Collapsible`](/javascript/ui/collapsible/) with `@floating-ui/dom` positioning, supporting interactive focusable content inside the overlay (menus, forms, rich cards), outside-click dismissal, and `Escape` key closing.
2. **Lightweight Tooltips ([`tooltip`](/javascript/ui/tooltip/) — `tooltipInit`):**
   - Triggered on hover/focus via `[data-ulu-tooltip="Help text"]` (or JSON config).
   - Dynamically creates and reuses a `.popover.popover--tooltip` DOM element with `role="tooltip"` for brief, non-interactive descriptions.

