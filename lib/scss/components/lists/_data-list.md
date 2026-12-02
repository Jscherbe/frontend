---
intro: Responsive CSS Subgrid list component that aligns item columns across rows on desktop and stacks cleanly on smaller viewports without rigid table markup.
optionalJs:
  - proxy-click
---

## Overview

`.data-list` is designed for self-explanatory or loosely structured row data (such as message lists, activity feeds, user directories, or key-value records) where semantic `<ul>`/`<li>` markup is preferable to a `<table>`.

- **Zero-Config Layout Presets:**
  - **Default:** Single fluid column (`1fr`).
  - **`.data-list--prefixed`:** `auto 1fr` layout for leading icons, avatars, or checkboxes.
  - **`.data-list--suffixed`:** `1fr auto` layout for trailing action buttons, badges, or timestamps.
  - **`.data-list--prefixed.data-list--suffixed`:** `auto 1fr auto` three-column layout.
- **Custom Multi-Column Subgrids:** Override `--ulu-data-list-columns` and `--ulu-data-list-columns-stacked` and use `.data-list__column--span-2` (or higher) to group columns that stack together on mobile while remaining aligned across all rows on desktop.
- **Clickable Rows (`.data-list--clickable`):** Add `data-ulu-proxy-click` to `<li class="data-list__item">` and `data-ulu-proxy-click-source` to the primary link inside the row, then initialize [`proxy-click`](/javascript/ui/proxy-click/) (`proxyClickInit()`).

