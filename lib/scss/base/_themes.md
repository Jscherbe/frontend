---
intro: Outputs the base .theme-* and .theme-invert CSS classes configured in the core themes module for page-wide or container-scoped light/dark theming.
relatedJs:
  - theme-toggle
---

## Scoped Theming & Contextual Inversion

- **Explicit Theme Scopes (`.theme-light`, `.theme-dark`):** Apply `.theme-dark` or `.theme-light` to `<html>`, `<body>`, or any individual container to immediately switch all CSS custom property tokens within that subtree.
- **Contextual Inversion (`.theme-invert`):** Automatically flips to the opposite theme of its ancestor scope (rendering dark inside a light container, and light inside a dark container).
- **Interactive Switching:** Pair with the [`theme-toggle`](/javascript/ui/theme-toggle/) JavaScript module (`themeToggleInit()`) to let users toggle themes via `data-ulu-theme-toggle`.

