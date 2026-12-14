---
intro: Outputs the base .theme-*, .theme-inverse, and .theme-fake-invert CSS classes configured in the core themes module for page-wide or container-scoped light/dark theming.
relatedJs:
  - theme-toggle
---

## Scoped Theming & Contextual Inversion

- **Explicit Theme Scopes (`.theme-{key}`, e.g. `.theme-light`, `.theme-dark`):** Apply `.theme-dark` or `.theme-light` to `<html>`, `<body>`, or any individual container to immediately switch all CSS custom property tokens within that subtree.
- **Contextual Inversion (`.theme-inverse`):** Automatically flips to the opposite theme of its ancestor scope (rendering dark inside a light container, and light inside a dark container). Controlled by `"output-inverse": true`.
- **Fake Inversion (`.theme-fake-invert`):** Applies a CSS filter inversion (`invert(1) hue-rotate(180deg) saturate(0.7)` by default) to adapt third-party embeds, iframes, or canvas widgets that cannot consume CSS custom properties. Also supports the legacy `.theme-dark-fake` alias.
- **Interactive Switching:** Pair with the [`theme-toggle`](/javascript/ui/theme-toggle/) JavaScript module (`themeToggleInit()`) to let users toggle themes via `data-ulu-theme-toggle`.

