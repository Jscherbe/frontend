---
title: Base
weight: 20
layout: default
intro: Top-of-stylesheet rules emitted before components—CSS normalization, :root custom properties, themes, default HTML elements, .h1–.h6 headlines, containers, keyframes, and print resets.
---

Output all base styles at once via the pre-built stylesheet (or `ulu.base-styles()`), or emit individual modules such as `@include ulu.base-typography-styles()`:

```scss
@use "@ulu/frontend/scss/stylesheets/base-styles";
```

## Controlling Included Base Modules

By default, `base-styles` (and `ulu.base-styles()`) outputs every base module. Filter output in your configuration before emitting styles:

```scss
// Exclude specific modules
@include ulu.base-set-excludes(("normalize", "print"));

// Or specify an explicit allowlist
@include ulu.base-set-includes(("normalize", "root", "themes", "typography", "elements"));
```

See [How It Works](/guide/how-it-works/#the-four-layers) for how Base interacts with Components and Helpers in the cascade.

