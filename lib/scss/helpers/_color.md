---
intro: Outputs color utility classes (.color-*) and helper-flagged color contexts (.color-context-*) at the bottom of the stylesheet so they can override component and base colors.
---

## Overview

`ulu.helper-color-styles()` emits two types of color utilities at the end of the CSS cascade:

1. **Single-Property Text Color Helpers (`.color-{name}`):** Emits `.color-{name}` (`color: ulu.color-get($name)`) for every palette entry enabled in `color.$color-classes` (by default `"black"`, `"white"`, and `"type"`). Enable additional palette colors via `ulu.color-set-color-classes()`.
2. **Helper Color Contexts (`.color-context-{name}`):** Emits any entry in `color.$contexts` configured with `"helper-class": true`. Because these are output in the Helpers layer rather than [`base/color`](/foundations/base/color/), they override component background and text colors.

```scss
@use "@ulu/frontend" as ulu;

// Enable additional .color-* text helper classes from the palette
@include ulu.color-set-color-classes((
  "accent": true,
  "danger": true,
  "type-secondary": true
));

// Add a color context emitted in the Helpers layer
@include ulu.color-set-contexts((
  "callout-accent": (
    "background-color": "accent",
    "color": "white",
    "helper-class": true
  )
), "deep");
```

