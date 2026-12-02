---
intro: Outputs typography scale helper classes (.type-large, .type-small, etc.) and single-purpose text utilities at the bottom of the stylesheet so they can override component and base rules.
---

## Helper vs. Base Typography

In `@ulu/frontend`, all typographic scale steps are configured in [`core/typography`](/foundations/core/typography/) (`typography.$sizes`), where each size specifies whether it outputs in the **Base** layer or the **Helpers** layer:

- **Helper Typography (`ulu.helper-typography-styles`):** Scale sizes (`small-x`, `small`, `base`, `large`, `large-x`, `large-xx`, `large-xxx`) are flagged with `"helper-class": true` and `"helper-class-prefixed": true`. They are emitted at the end of the stylesheet with the `.type-` prefix (e.g., `.type-large`, `.type-small`) and set only `font-size` and `line-height` (no margins, bold weight, or color). Because they sit in the Helpers layer, **they can reliably override typography inside any component or base headline**.
- **Base Typography ([`base/typography`](/foundations/base/typography/)):** Headlines (`h1`–`h6`) are flagged with `"base-class": true` and `"base-class-prefixed": false` (`.h1`–`.h6`) and are emitted at the top of the stylesheet with headline margins, bold weight, and headline color so components or helper classes can override them when needed.

## Typography Helper Reference

In addition to the `.type-{size}` scale classes, `ulu.helper-typography-styles()` outputs the following single-purpose utility classes:

| Category | Classes | Description |
| :--- | :--- | :--- |
| **Type Scale** | `.type-small-x`, `.type-small`, `.type-base`, `.type-large`, `.type-large-x`, `.type-large-xx`, `.type-large-xxx`, `.type-inherit` | Applies responsive font-size and line-height from `typography.$sizes` (or inherits from parent). |
| **Font Weight & Style** | `.type-light`, `.type-normal`, `.type-semibold`, `.type-bold`, `.type-italic` | Overrides `font-weight` or `font-style` using configured typography weights. |
| **Font Family** | `.type-family`, `.type-family-sans`, `.type-family-serif`, `.type-family-mono` | Switches `font-family` to the configured default, sans-serif, serif, or monospace stack. |
| **Alignment & Transform** | `.type-left`, `.type-center`, `.type-right`, `.type-upper`, `.type-lower`, `.type-title` | Controls `text-align` and `text-transform` (`.type-upper` includes configured `letter-spacing-uppercase`). |
| **Line Height & Measure** | `.line-height-dense`, `.line-height-spaced`, `.type-max-width`, `.type-max-width-small` | Adjusts `line-height` (`1.3` or `1.75` by default) or constrains reading width (`60em` / `45em`). |
| **Truncation & Wrapping** | `.type-truncate`, `.type-word-break`, `.type-word-break-all` | Single-line ellipsis truncation or hyphenated word-breaking for long strings/URLs. |

