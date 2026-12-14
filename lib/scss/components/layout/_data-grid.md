---
intro: Declarative 12-column responsive Flexbox grid system powered by `gap` and CSS custom properties, controlled via readable `data-grid` and `data-grid-item` attributes instead of verbose utility class lists.
relatedJs:
  - grid
---

## How `data-grid` Works

Instead of chaining numerous breakpoint classes onto every element, `data-grid` uses two concise attributes:

- **Container (`data-grid`):** Defines grid-level settings such as `columns: 12`, alignment (`justify: center`, `align: center`), gutters (`gutters: false`, `gutters-row: true`, `gutter-scale: small`), and divider rules (`rules-row: between`, `rules-column: right`).
- **Columns (`data-grid-item`):** Defines column spans (`width: 6`), flexible sizing (`width: fill` to claim remaining row space, `width: auto` to size to content), offsets (`offset: 2`), and sticky positioning (`sticky: top`) per breakpoint (e.g. `width-medium: fill`, `width-large: 4`). On the smallest breakpoint, items span 100% width by default unless configured otherwise.

### Browser Support

This module uses Flexbox `gap`, CSS custom properties, `:is()`, and logical properties (no negative margins, floats, or clearfix). It requires modern browsers (Chrome 88+, Firefox 78+, Safari 14.1+, Edge 88+) and does not support legacy browsers such as IE11.

### Gutters & Custom Properties

The `gutter` setting defines the **full gap** between columns and rows (default `28px`, scaling at `medium` and `large` breakpoints). Gutter sizes, `gutter-scale` multipliers, and `gutters: false` are driven by internal CSS custom properties (`--ulu-data-grid-gap`, `--ulu-data-grid-gutter-scale`, `--ulu-data-grid-column-gap`, `--ulu-data-grid-row-gap`), so column widths, offsets, and divider rules stay aligned automatically across all breakpoints and gutter scales.

### Dynamic Row & Column Divider Rules (`gridInit`)

When using `rules-row` or `rules-column` options on grids that wrap across multiple rows or reflow at breakpoints, initialize the [`grid`](/javascript/ui/grid/) JavaScript module (`gridInit()`). It calculates and updates position classes on items (first/last in row/column) so border rules align cleanly and never appear on outer edges.

Divider rule styles are enabled by default (`"rules-enabled": true`). If a project does not use divider rules, omit that CSS with:

```scss
@include ulu.component-data-grid-set(( "rules-enabled" : false ));
```
