---
intro: Accessible ARIA tablist and tabpanel component styles supporting horizontal, vertical, and full-bleed layouts.
relatedJs:
  - tabs
  - tab-manager
---

## Architecture: Styling vs. Behavior

The `.tabs` SCSS module styles the tablist bar (`.tabs__tablist`), tab buttons (`.tabs__tab`), active selection indicator, and content panels (`.tabs__tabpanel`).

Interactive ARIA keyboard navigation (`role="tablist"`, `role="tab"`, `role="tabpanel"`), URL hash deep-linking, and equal-height panel calculation are provided by:

- **[`tabs`](/javascript/ui/tabs/) (`tabsInit`):** Scans the DOM for `[data-ulu-tablist]` elements and initializes them automatically (including on `pageModified` events).
- **[`tab-manager`](/javascript/ui/tab-manager/) (`TabManager`):** The underlying class used by `tabs` for programmatic tab control and keyboard accessibility.

