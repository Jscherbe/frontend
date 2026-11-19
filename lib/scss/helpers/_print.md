---
intro: Outputs print utility classes (.no-print, .print-only, .print-exact, and .print-invert) at the bottom of the stylesheet.
---

## Print Helper Reference

`ulu.helper-print-styles()` outputs four single-purpose print utility classes:

| Class | Media Scope | Description |
| :--- | :--- | :--- |
| `.no-print` | `@media print` | Hides navigation, toolbars, or interactive chrome when printing (`display: none !important`). |
| `.print-only` | `@media screen` | Hides print-specific headers, QR codes, or footers on screen so they only appear when printed. |
| `.print-exact` | All | Sets `print-color-adjust: exact` so background colors and status badges retain their exact color in print. |
| `.print-invert` | `@media print` | Applies `filter: invert(1) saturate(0)` to flip dark-themed regions into ink-friendly light greyscale when printed. |

