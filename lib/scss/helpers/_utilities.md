---
intro: Outputs general-purpose utility classes for margin cropping (.crop-margins), margin/padding zeroing (.no-margin*, .no-padding*), flex item/axis alignment, sizing, and overflow.
---

## Utility Helper Reference

`ulu.helper-utilities-styles()` outputs bottom-of-stylesheet overrides for common layout, spacing, and alignment adjustments:

| Category | Classes | Description |
| :--- | :--- | :--- |
| **Margin Cropping** | `.crop-margins`, `.crop-margins--first`, `.crop-margins--last` | Strips `margin-top` from `:first-child` and `margin-bottom` from `:last-child`. Combine `.crop-margins` with `.crop-margins--first` (crops only `:first-child`) or `.crop-margins--last` (crops only `:last-child`). |
| **Zero Margin / Padding** | `.no-margin`, `.no-margin-top`, `.no-margin-bottom`, `.no-margin-left`, `.no-margin-right`, `.no-padding`, `.no-padding-top`, `.no-padding-bottom`, `.no-padding-left`, `.no-padding-right` | Resets margin or padding to `0` on all sides or a specific side. |
| **Auto Margin & Centering** | `.margin-auto` (or `.center`), `.margin-left-auto`, `.margin-right-auto` | Applies `auto` horizontal margins for centering blocks or pushing flex children. |
| **Flex Item & Container** | `.flex-grow`, `.flex-shrink`, `.flex-wrap`, `.flex-basis-full`, `.align-items-{start\|center\|end}`, `.justify-content-{start\|center\|end\|space-between}`, `.align-self-{start\|center\|end\|baseline}` | Controls flex item growth/wrapping and cross/main-axis alignment. |
| **Sizing & Images** | `.full-width`, `.full-height`, `.full-min-height`, `.no-min-width`, `.image-fill` (`object-fit: cover`), `.image-full-width` | Forces `100%` dimensions, `min-width: 0` (for flex/grid truncation), or responsive image sizing. |
| **Inline Flow & Overflow** | `.flow-inline`, `.overflow-hidden`, `.no-scroll-x`, `.no-scroll-y` | `.flow-inline` adds typographic `space-size` margins between adjacent inline items. |

