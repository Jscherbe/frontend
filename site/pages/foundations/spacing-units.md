---
title: Spacing & Units
weight: 25
iconClass: fas fa-ruler-combined
layout: default
intro: Named spacing scale shared across components and margin/padding helper classes.
---

## Setup

```scss
@use "@ulu/frontend/scss" as ulu;

// 1. Config (Core) — configure named spacing sizes
@include ulu.units-set((
  "small": 0.75rem,
  "medium": 1.5rem,
  "large": 3rem
));

// 2. Base — (none; components and base modules consume units tokens directly)

// 3. Helpers — emits .margin-*, .padding-*, .no-margin-* utility classes
@include ulu.helper-units-styles();
```

## Spacing Helpers Demo

{% CodePreview %}
<div class="padding-small margin-bottom-small" style="background: rgba(127, 127, 127, 0.12); border-radius: 4px;">
  <code>.padding-small .margin-bottom-small</code>
</div>
<div class="padding-medium" style="background: rgba(127, 127, 127, 0.12); border-radius: 4px;">
  <code>.padding-medium</code>
</div>
{% endCodePreview %}

## Layer Modules

- **Config (Core):** [`units`](/foundations/core/units/) (`ulu.units-*`) — spacing tokens and `units-get()` lookup.
- **Helpers:** [`helpers/units`](/foundations/helpers/units/) (`ulu.helper-units-*`) — margin and padding utility classes.

