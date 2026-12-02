---
intro: Manages font families, fluid/responsive type scales, line heights, font weights, and the size configuration map that drives both Base and Helper typography classes.
---

## Overview

The `typography` core module centralizes all text styling rules, font families, and the `$sizes` preset scale (`"small-x"`, `"small"`, `"base"`, `"large"`, `"large-x"`, `"large-xx"`, `"large-xxx"`, and `"h1"`–`"h6"`).

- **Configuring Type Settings (`ulu.typography-set`):** Override base font families, weights, or responsive scale ratios globally before compiling base and component styles.
- **Applying Type Sizes in SCSS (`ulu.typography-size`):** Components and custom selectors call `@include ulu.typography-size("large")` to apply font-size, unitless line-height, and responsive scaling consistently.

## Base vs. Helper Typography Classes

A key design concept in `@ulu/frontend` is how entries in `typography.$sizes` are routed to either the **Base** layer (top of the stylesheet) or the **Helpers** layer (bottom of the stylesheet):

| Layer | Config Flag | Default PrefixFlag | Default Sizes | Purpose in the CSS Cascade |
| :--- | :--- | :--- | :--- | :--- |
| **[Base Typography](/foundations/base/typography/)** (`ulu.base-typography-styles`) | `"base-class": true` | `"base-class-prefixed": false` (`.h1`–`.h6`) | `h1`, `h2`, `h3`, `h4`, `h5`, `h6` | Emitted **before** components. Includes headline margins, bold weight, and headline color. Placed in Base so **components or more specific selectors can easily override them**. |
| **[Helper Typography](/foundations/helpers/typography/)** (`ulu.helper-typography-styles`) | `"helper-class": true` | `"helper-class-prefixed": true` (`.type-*`) | `small-x`, `small`, `base`, `large`, `large-x`, `large-xx`, `large-xxx` | Emitted **after** components. Sets only `font-size` and `line-height` (no margins or color). Placed in Helpers so **they can override component and base styles**. |

When you use the `ulu.typography-new-size($font-size, $line-height, $is-headline)` helper function:
- Passing `$is-headline: true` sets `"base-class": true`, `"base-class-prefixed": false`, and `"helper-class": false` (along with headline margins, bold weight, and `"headline"` color).
- Passing `$is-headline: false` (default) sets `"helper-class": true`, `"helper-class-prefixed": true`, and `"base-class": false`.

You can customize any existing or custom size entry via `ulu.typography-set-sizes()`:

```scss
@use "@ulu/frontend" as ulu;

@include ulu.typography-set-sizes((
  // Adjust an existing base headline size
  "h1": (
    "font-size": 2.75rem,
    "line-height": 1.15
  ),
  // Add a custom display size emitted in Base as .display-hero
  "display-hero": (
    "font-size": 3.5rem,
    "line-height": 1.1,
    "font-weight": bold,
    "base-class": true,
    "base-class-prefixed": false
  ),
  // Add a custom utility size emitted in Helpers as .type-micro
  "micro": (
    "font-size": 0.7rem,
    "line-height": 1.3,
    "helper-class": true,
    "helper-class-prefixed": true
  )
), "deep");
```
