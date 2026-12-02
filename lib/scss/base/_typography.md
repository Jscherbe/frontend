---
intro: Outputs base typography classes (such as .h1 through .h6) at the top of the stylesheet so components and specific rules can override them when needed.
---

## Base vs. Helper Typography

In `@ulu/frontend`, typography sizes are defined in [`core/typography`](/foundations/core/typography/) (`typography.$sizes`), and each entry specifies whether it should be output as a **base class** (`"base-class": true`) or a **helper class** (`"helper-class": true`):

- **Base Typography (`ulu.base-typography-styles`):** Headlines (`h1`–`h6`) are flagged with `"base-class": true` and `"base-class-prefixed": false`, outputting `.h1` through `.h6` in the Base layer (before components). Because headline styles apply structural defaults (`margin-top`, `margin-bottom`, `font-weight: bold`, and the `"headline"` palette color), placing them in the Base layer allows components or utility helpers (like `.no-margin-top` or `.type-light`) to override them cleanly.
- **Helper Typography ([`helpers/typography`](/foundations/helpers/typography/)):** Non-headline scale sizes (`small-x`, `small`, `base`, `large`, `large-x`, `large-xx`, `large-xxx`) are flagged with `"helper-class": true` and `"helper-class-prefixed": true`, outputting `.type-small` through `.type-large-xxx` at the bottom of the stylesheet so they can override components and base styles.

> **Note:** In `@ulu/frontend`, raw `<h1>`–`<h6>` tags are reset in `base/elements` so UI components (cards, modals, accordions) don't have to fight browser heading margins. Apply `.h1`–`.h6` directly to any heading element (or use `.wysiwyg` for rich-text containers).

## Customizing Base Typography Sizes

Use `ulu.typography-set-sizes()` before outputting styles to customize headline sizes or mark a custom size as a base class:

```scss
@use "@ulu/frontend" as ulu;

@include ulu.typography-set-sizes((
  "h1": (
    "font-size": 2.75rem,
    "margin-top": 0
  ),
  "lead": (
    "font-size": 1.25rem,
    "line-height": 1.6,
    "base-class": true,
    "base-class-prefixed": true // Outputs .type-lead in Base
  )
), "deep");
```

