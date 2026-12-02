---
title: Color & Themes
weight: 15
iconClass: fas fa-palette
layout: default
intro: Central color palette, semantic tokens, light/dark CSS custom property themes, and color utility classes.
---

## Setup

```scss
@use "@ulu/frontend/scss" as ulu;

// 1. Config (Core) — define palette colors and theme token maps
@include ulu.color-set((
  "accent": #0b5fff,
  "type": ulu.cssvar-use("color-type")
));
@include ulu.themes-set((
  "default": "light"
));

// 2. Base — emits .theme-* custom properties and .color-context-* classes
@include ulu.base-themes-styles();
@include ulu.base-color-styles();

// 3. Helpers — emits .color-* text and background utility classes
@include ulu.helper-color-styles();
```

## Color Swatches & Theme Context Demo

{% CodePreview %}
<div class="layout-flex layout-flex--wrap" style="gap: 0.75rem;">
  <div class="padding-small background-surface-2" style="border: 1px solid var(--site-color-rule-light, #ccc); border-radius: 4px;">
    <strong>Surface 2</strong>
    <div class="type-small color-type-secondary">Secondary text</div>
  </div>
  <div class="padding-small theme-dark" style="background-color: var(--site-color-background, #1a1a1a); color: var(--site-color-type, #fff); border-radius: 4px;">
    <strong>.theme-dark</strong>
    <div class="type-small">Scoped dark context</div>
  </div>
</div>
{% endCodePreview %}

## Layer Modules

- **Config (Core):** [`color`](/foundations/core/color/) (`ulu.color-*`) and [`themes`](/foundations/core/themes/) (`ulu.themes-*`).
- **Base:** [`base/color`](/foundations/base/color/) (`ulu.base-color-*`) and [`base/themes`](/foundations/base/themes/) (`ulu.base-themes-*`).
- **Helpers:** [`helpers/color`](/foundations/helpers/color/) (`ulu.helper-color-*`).
- **JavaScript:** Pair with [`theme-toggle`](/javascript/ui/theme-toggle/) (`themeToggleInit()`) for runtime switching. See [Theming (Light/Dark Mode)](/guide/theming-light-dark/).

