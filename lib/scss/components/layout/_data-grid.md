---
intro: Declarative 12-column responsive CSS Grid system controlled via readable data-grid and data-grid-item attributes instead of verbose utility class lists.
relatedJs:
  - grid
---

## How `data-grid` Works

Instead of chaining numerous breakpoint classes onto every element, `data-grid` uses two concise attributes:

- **Container (`data-grid`):** Defines grid-level settings such as `columns: 12`, alignment (`justify: center`, `align: center`), gutters (`gutters: false`, `gutters-row: true`), and divider rules (`rules-row: between`, `rules-column: right`).
- **Columns (`data-grid-item`):** Defines column spans (`width: 6`), offsets (`offset: 2`), and sticky positioning (`sticky: top`) per breakpoint. On the smallest breakpoint, items span 100% width by default unless configured otherwise.

### Dynamic Row & Column Divider Rules (`gridInit`)

When using `rules-row` or `rules-column` options on grids that wrap across multiple rows or reflow at breakpoints, initialize the [`grid`](/javascript/ui/grid/) JavaScript module (`gridInit()`). It calculates and updates position classes on items (first/last in row/column) so border rules never appear on outer edges.

