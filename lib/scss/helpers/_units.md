---
intro: Outputs directional and all-side .margin-* and .padding-* spacing helper classes generated from the units.$config scale.
---

## Overview

`ulu.helper-units-styles()` generates `.margin*` and `.padding*` utility classes for every preset defined in [`units.$config`](/scss/core/units/) across all four sides (`top`, `bottom`, `left`, `right`):

| Scale Key | Default Value | All-Side Classes | Directional Classes (`{side}` = `top`, `bottom`, `left`, `right`) |
| :--- | :--- | :--- | :--- |
| `default` (`1`) | `1rem` | `.margin`, `.margin-default`, `.padding`, `.padding-default` | `.margin-{side}`, `.margin-{side}-default`, `.padding-{side}`, `.padding-{side}-default` |
| `small-x` | `0.5rem` | `.margin-small-x`, `.padding-small-x` | `.margin-{side}-small-x`, `.padding-{side}-small-x` |
| `small` | `0.75rem` | `.margin-small`, `.padding-small` | `.margin-{side}-small`, `.padding-{side}-small` |
| `large` | `2rem` | `.margin-large`, `.padding-large` | `.margin-{side}-large`, `.padding-{side}-large` |
| `large-x` | `3rem` | `.margin-large-x`, `.padding-large-x` | `.margin-{side}-large-x`, `.padding-{side}-large-x` |
| `large-xx` | `4rem` | `.margin-large-xx`, `.padding-large-xx` | `.margin-{side}-large-xx`, `.padding-{side}-large-xx` |

To reduce CSS output when you only need specific sides or scale steps, configure `"sides"` and/or `"units"` before outputting styles:

```scss
@use "@ulu/frontend" as ulu;

@include ulu.helper-units-set((
  "sides": ("top", "bottom"),
  "units": ("small", "large")
));
```

