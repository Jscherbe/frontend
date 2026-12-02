---
intro: Accessible hover and focus tooltips (data-ulu-tooltip) positioned dynamically with Floating UI, supporting inline text or HTML content from referenced DOM elements.
relatedScss:
  - popover
---

## Overview

While [`popover`](/javascript/ui/popover/) is designed for interactive overlays (menus, forms, cards), `tooltip` (`tooltipInit()`) provides lightweight, non-interactive descriptions triggered on pointer hover and keyboard focus.

- **Simple String:** `<button data-ulu-tooltip="Helpful description">...</button>`
- **JSON Configuration (`fromElement` / `content`):** Pass a JSON object to `data-ulu-tooltip` to pull rich HTML content from a hidden DOM element (`{ "fromElement": "#my-tip", "isHtml": true }`) or customize Floating UI placement.
- **Styling:** Tooltips render using the `.popover.popover--tooltip` classes from the [`popover`](/scss/components/collapsible/popover/) SCSS component.

