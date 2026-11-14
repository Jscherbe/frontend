---
intro: Manages font families, fluid/responsive type scales, line heights, font weights, and typography mixins used across base elements and components.
---

## Overview

The `typography` core module centralizes all text styling rules and type-size presets (`"small-x"`, `"small"`, `"base"`, `"large"`, `"large-x"`, `"h1"`–`"h6"`).

- **Configuring Type Scales (`ulu.typography-set`):** Override base font families, weights, or responsive size maps globally before compiling base and component styles.
- **Applying Type Sizes (`ulu.typography-size`):** Components and custom selectors call `@include ulu.typography-size("large")` to apply font-size, line-height, and responsive breakpoint adjustments consistently.

