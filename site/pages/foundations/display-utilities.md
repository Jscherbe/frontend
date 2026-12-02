---
title: Display & Utilities
weight: 30
iconClass: fas fa-sliders
layout: default
intro: Shared element tokens (borders, radii, rules), default HTML element styles, responsive display helpers, and general-purpose utility classes.
---

## Setup

```scss
@use "@ulu/frontend/scss" as ulu;

// 1. Config (Core) — shared element, button, and form tokens
@include ulu.element-set((
  "border-radius": 0.375rem,
  "rule-width": 1px
));

// 2. Base — default HTML element formatting (links, headings, hr, code, etc.)
@include ulu.base-elements-styles();

// 3. Helpers — visibility, display, and general utility classes
@include ulu.helper-display-styles();
@include ulu.helper-utilities-styles();
```

## Utilities Demo

{% CodePreview %}
<div class="crop-margins padding-small" style="background: rgba(127, 127, 127, 0.12); border-radius: 4px;">
  <p><code>.crop-margins</code> strips top margin from the first child and bottom margin from the last child.</p>
  <p>No extra spacing leaks out of cards, callouts, or panels.</p>
</div>
{% endCodePreview %}

## Layer Modules

- **Config (Core):** [`element`](/foundations/core/element/) (`ulu.element-*`), [`button`](/foundations/core/button/) (`ulu.button-*`), and [`form`](/foundations/core/form/) (`ulu.form-*`).
- **Base:** [`base/elements`](/foundations/base/elements/) (`ulu.base-elements-*`).
- **Helpers:** [`helpers/display`](/foundations/helpers/display/) (`ulu.helper-display-*`) and [`helpers/utilities`](/foundations/helpers/utilities/) (`ulu.helper-utilities-*`).

