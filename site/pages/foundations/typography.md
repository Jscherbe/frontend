---
title: Typography
weight: 10
iconClass: fas fa-font
layout: default
intro: Font families, weights, responsive type scale, heading classes (.h1–.h6), and size helpers (.type-*).
---

## Setup

```scss
@use "@ulu/frontend/scss" as ulu;

// 1. Config (Core) — customize type scale and font families before outputting CSS
@include ulu.typography-set((
  "font-family-sans": ("Inter", system-ui, sans-serif),
  "font-size-base": 1rem
));

// 2. Base — emits body typography and .h1–.h6 heading classes (top of stylesheet)
@include ulu.base-typography-styles();

// 3. Helpers — emits .type-large, .type-small, .type-bold, etc. (bottom of stylesheet)
@include ulu.helper-typography-styles();
```

## Type Scale Demo

{% CodePreview %}
<p class="h1 no-margin-top">Heading 1 (.h1)</p>
<p class="h2">Heading 2 (.h2)</p>
<p class="h3">Heading 3 (.h3)</p>
<p class="h4">Heading 4 (.h4)</p>
<p class="type-large">Large body copy (.type-large)</p>
<p>Default body copy</p>
<p class="type-small type-light">Small secondary text (.type-small .type-light)</p>
{% endCodePreview %}

## Layer Modules

- **Config (Core):** [`typography`](/foundations/core/typography/) (`ulu.typography-*`) — font tokens, scale definitions, and `typography-size()` mixin.
- **Base:** [`base/typography`](/foundations/base/typography/) (`ulu.base-typography-*`) — base heading classes (`.h1`–`.h6`) emitted before components.
- **Helpers:** [`helpers/typography`](/foundations/helpers/typography/) (`ulu.helper-typography-*`) — override classes (`.type-*`) emitted after components.

