---
intro: Core configuration module for the CSS custom property theming system, orchestrating contextual light/dark palettes and theme inversion scopes.
relatedJs:
  - theme-toggle
---

## Overview

The `themes` core module defines the token maps for contextual themes (such as `"light"` and `"dark"`).

- **Contextual Scoping:** Themes work by overriding CSS custom properties (`--ulu-*`) within a `.theme-light` or `.theme-dark` class scope, allowing you to theme either the entire page or an individual section/card without duplicating component selectors.
- **Outputting Theme Classes:** Use the [`base/themes`](/foundations/base/themes/) module (`@include ulu.base-themes-styles()`) to output the `.theme-*` and `.theme-invert` classes, and pair with the [`theme-toggle`](/javascript/ui/theme-toggle/) JavaScript module for interactive user theme switching.

