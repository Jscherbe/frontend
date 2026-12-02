---
title: Core
weight: 10
layout: default
intro: Root-level configuration registries, functions, and mixins shared across the library. Core modules never output CSS on their own.
---

Core modules are forwarded from `@ulu/frontend/scss` using their module name as the prefix (`ulu.<module>-*`):

```scss
@use "@ulu/frontend/scss" as ulu;

// Configure shared tokens before outputting styles
@include ulu.color-set((
  "accent": #0b5fff
));

// Use core functions and mixins in custom stylesheets
.custom-element {
  color: ulu.color-get("accent");
  border-bottom: ulu.element-get-rule-style("light");

  @include ulu.breakpoint-min("medium") {
    @include ulu.typography-size("large");
  }
}
```

See [Config &amp; Theming](/guide/theming/) for how component modules inherit fallback values from Core.

