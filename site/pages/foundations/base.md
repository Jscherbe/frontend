---
title: Base
weight: 60
layout: default
hideIndexInMenu: true
intro: Foundational top-of-stylesheet rules including CSS normalization, root custom properties, default HTML element formatting, shared keyframes, and print resets.
---

Base module styles can be output individually (e.g., `@include ulu.base-root-styles()`), all at once via `@include ulu.base-styles()`, or by importing the pre-built stylesheet module:

```scss
@use "@ulu/frontend/scss/stylesheets/base-styles";
```

## Controlling Included Base Modules

By default, `base-styles` (and `ulu.base-styles()`) outputs all base modules. In your configuration before output, you can either exclude specific modules or define an explicit allowlist:

```scss
// Option 1: Include everything except specific modules
@include ulu.base-set-excludes(("normalize", "print"));

// Option 2: Output only the listed base modules
@include ulu.base-set-includes(("normalize", "root", "themes", "typography", "elements"));
```

## Why Base vs. Helpers Exist in the Cascade

Several core systems in `@ulu/frontend`—such as [`typography`](/foundations/core/typography/), [`color`](/foundations/core/color/), [`layout`](/foundations/core/layout/), and `print`—have output modules in both **Base** and **[Helpers](/foundations/helpers/)**:

- **Base Styles (`ulu.base-styles()`)** are emitted **at the top of the stylesheet** (before components). Entries flagged with `"base-class": true`—such as `.h1`–`.h6` headlines in [`base/typography`](/foundations/base/typography/), `.color-context-dark` in [`base/color`](/foundations/base/color/), and `.container*` / `.layout-flex*` in [`base/layout`](/foundations/base/layout/)—carry foundational defaults (like headline margins, bold weight, or container padding) that **components or helper classes may need to override**.
- **Helper Styles (`ulu.helper-styles()`)** are emitted **at the bottom of the stylesheet** (after components). Entries flagged with `"helper-class": true`—such as `.type-large` or `.type-small` in [`helpers/typography`](/foundations/helpers/typography/)—are specific overrides designed to win in the cascade over both base elements and components.
