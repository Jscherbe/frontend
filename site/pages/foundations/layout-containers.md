---
title: Layout & Containers
weight: 20
iconClass: fas fa-table-columns
layout: default
intro: Responsive containers, max-width constraints, z-index layers, and flex/width layout utilities.
---

## Setup

```scss
@use "@ulu/frontend/scss" as ulu;

// 1. Config (Core) — set container widths, gutters, and z-index layers
@include ulu.layout-set((
  "container-width": 75rem,
  "container-gutter": 1.25rem
));

// 2. Base — emits .container, .container-small, .container-large, and flex base classes
@include ulu.base-layout-styles();

// 3. Helpers — emits .width-* and .max-width-* utility classes
@include ulu.helper-layout-styles();
```

## Containers Demo

{% CodePreview %}
<div class="container-small padding-small margin-bottom-small" style="background: rgba(127, 127, 127, 0.12); border-radius: 4px;">
  <code>.container-small</code> — narrow reading measure
</div>
<div class="container padding-small" style="background: rgba(127, 127, 127, 0.12); border-radius: 4px;">
  <code>.container</code> — default page width
</div>
{% endCodePreview %}

## Layer Modules

- **Config (Core):** [`layout`](/foundations/core/layout/) (`ulu.layout-*`) — container widths, z-index layers, and layout mixins.
- **Base:** [`base/layout`](/foundations/base/layout/) (`ulu.base-layout-*`) — container and base flex layout classes.
- **Helpers:** [`helpers/layout`](/foundations/helpers/layout/) (`ulu.helper-layout-*`) — width and max-width overrides.

