---
title: Core
weight: 50
layout: default
hideIndexInMenu: true
intro: Root-level foundational configuration registries, functions, and mixins used throughout the library. Core modules never output CSS directly.
---

Core modules are forwarded from the main `@ulu/frontend/scss` entry point with their module name as a prefix (`ulu.<module>-*`):

```scss
@use "@ulu/frontend/scss" as ulu;

.custom-element {
  color: ulu.color-get("accent");
  border-bottom: ulu.element-get-rule-style("light");

  @include ulu.breakpoint-min("medium") {
    @include ulu.typography-size("large");
  }
}
```
