---
title: Components
weight: 20
layout: default
hideIndexInMenu: true
intro: Self-contained visual UI component modules organized by functional category. Components inherit defaults from Core and Base and can be overridden by Helpers.
---

Component styles can be output individually (e.g., `@include ulu.component-card-styles()`), all at once via `@include ulu.component-styles()`, or by importing the pre-built stylesheet module:

```scss
@use "@ulu/frontend/scss/stylesheets/component-styles";
```

## Controlling Included Components

By default, `component-styles` (and `ulu.component-styles()`) outputs all components. In your configuration before output, you can either exclude unused components or define an explicit allowlist of only the components your project needs:

```scss
// Option 1: Include everything except specific components
@include ulu.component-set-excludes(("flipcard", "flipcard-grid", "scroll-slider"));

// Option 2: Output only the listed components
@include ulu.component-set-includes(("button", "card", "modal", "tabs"));
```
