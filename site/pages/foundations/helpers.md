---
title: Helpers
weight: 70
layout: default
hideIndexInMenu: true
intro: Bottom-of-stylesheet single-purpose utility classes (color, display, layout, typography, units, and visibility overrides) designed to override component and base rules.
---

Helper module styles can be output individually (e.g., `@include ulu.helper-display-styles()`), all at once via `@include ulu.helper-styles()`, or by importing the pre-built stylesheet module at the end of your main stylesheet:

```scss
@use "@ulu/frontend/scss/stylesheets/helper-styles";
```

## Controlling Included Helpers

By default, `helper-styles` (and `ulu.helper-styles()`) outputs all helper modules. In your configuration before output, you can either exclude specific helpers or define an explicit allowlist:

```scss
// Option 1: Include everything except specific helpers
@include ulu.helper-set-excludes(("color"));

// Option 2: Output only the listed helper modules
@include ulu.helper-set-includes(("display", "utilities", "units"));
```

## Helpers vs. Base in the Cascade

In `@ulu/frontend`, **Helpers** (`ulu.helper-styles()`) are always emitted **after** **[Base](/foundations/base/)** and **[Components](/components/)** so single-purpose utilities naturally override component defaults without requiring `!important` everywhere:

- **Typography Scale Helpers ([`helpers/typography`](/foundations/helpers/typography/)):** Sizes in `typography.$sizes` configured with `"helper-class": true` and `"helper-class-prefixed": true` output as `.type-large`, `.type-small`, etc. Unlike `.h1`–`.h6` in [`base/typography`](/foundations/base/typography/) (which sit in Base so components can override their margins and bold weight), `.type-*` helpers only set `font-size` and `line-height` at the bottom of the stylesheet so they can override any component or headline.
- **Color, Layout & Unit Helpers:** Similarly, [`helpers/color`](/foundations/helpers/color/), [`helpers/layout`](/foundations/helpers/layout/), [`helpers/units`](/foundations/helpers/units/), [`helpers/display`](/foundations/helpers/display/), and [`helpers/utilities`](/foundations/helpers/utilities/) provide targeted overrides for spacing, widths, visibility, and flex alignment.
