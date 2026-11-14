---
intro: Core ARIA tablist controller implementing keyboard roving tabindex, panel visibility toggling, optional equal-height panels, and URL hash synchronization.
relatedScss:
  - tabs
---

## Overview

`TabManager` is the underlying class instantiated by [`tabsInit()`](/javascript/ui/tabs/) (and available directly for manual programmatic instantiation).

### Key Capabilities
- **Accessible Keyboard Navigation:** Implements WAI-ARIA tablist keyboard patterns (`ArrowLeft`/`ArrowRight`, `ArrowUp`/`ArrowDown` when `vertical: true` or `allArrows: true`, `Home`, and `End`) with roving `tabindex`.
- **Equal Heights (`equalHeights: true`):** Automatically measures all tab panels on initialization and `pageResized` events and applies a uniform `min-height` to prevent layout shift when switching tabs.
- **URL Hash Deep-Linking (`openByUrlHash` / `setUrlHash`):** Opens the matching tab when the page loads with a `#tab-id` or `#panel-id` hash, and optionally updates the URL hash as the user switches tabs.

