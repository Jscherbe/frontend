---
intro: Responsive horizontal scroll wrapper for wide HTML tables so they remain usable on narrow viewports without breaking page layout.
optionalJs:
  - overflow-scroller
---

## Overview

Wrap native `<table>` or [`.data-table`](/scss/components/lists/data-table/) elements in `<div class="table-scroller">` to enable smooth horizontal overflow scrolling when the table exceeds the container width.

- **Preventing Header Wrap (`.table-scroller--nowrap`):** Prevents table cells or headers from wrapping onto multiple lines, ensuring columns maintain readable widths and scroll horizontally on small screens.
- **Interactive Scroll Controls:** Can be paired with [`OverflowScroller`](/javascript/ui/overflow-scroller/) if you want to inject previous/next scroll buttons above or beside a wide table.

