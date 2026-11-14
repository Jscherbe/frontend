---
intro: Named responsive breakpoint configuration and media-query mixins (min, max, between, only) shared across SCSS layouts and the JavaScript BreakpointManager.
relatedJs:
  - breakpoints
---

## Overview

The `breakpoint` core module defines named viewport thresholds (such as `"small"`, `"medium"`, `"large"`, `"extra-large"`) and provides mixins for writing directional media queries:

- **`ulu.breakpoint-min($name)`:** Applies styles at and above the named breakpoint (`min-width`).
- **`ulu.breakpoint-max($name)`:** Applies styles below the named breakpoint (`max-width`).
- **`ulu.breakpoint-between($min, $max)` / `ulu.breakpoint-only($name)`:** Targets a specific breakpoint range.
- **JavaScript Synchronization:** Base root styles expose the active breakpoint name as a CSS custom property so the [`breakpoints`](/javascript/ui/breakpoints/) JavaScript module (`BreakpointManager`) stays synchronized with your Sass breakpoints without duplicating pixel values.

