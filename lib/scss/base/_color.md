---
intro: Outputs color-context classes (.color-context-dark, .color-context-light) in the Base layer so components and helper classes can override them when needed.
---

## Base vs. Helper Color Contexts

Just like [`typography`](/foundations/core/typography/), [`color.$contexts`](/foundations/core/color/) supports routing color contexts (`background-color` + `color` pairs) to either the **Base** layer or the **Helpers** layer:

- **Base Color Contexts (`ulu.base-color-styles`):** Any entry in `color.$contexts` with `"base-class": true` (by default `"dark"` and `"light"`) is emitted at the top of the stylesheet as `.color-context-{name}`. Placing foundational section contexts in the Base layer allows components or helper classes inside the container to override background or text colors without specificity conflicts.
- **Helper Color Contexts & Color Utilities ([`helpers/color`](/foundations/helpers/color/)):** Contexts flagged with `"helper-class": true`, along with single-property `.color-{name}` text color classes (`color.$color-classes`), are emitted at the bottom of the stylesheet by `ulu.helper-color-styles()`.

```scss
@use "@ulu/frontend" as ulu;

@include ulu.color-set-contexts((
  "brand": (
    "background-color": "accent",
    "color": "white",
    "base-class": true // Emits .color-context-brand in Base
  )
), "deep");
```

