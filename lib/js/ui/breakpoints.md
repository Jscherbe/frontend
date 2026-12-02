---
intro: Reads active responsive breakpoint values exposed via CSS custom properties and triggers directional (min, max, only) JavaScript callbacks as the viewport resizes.
relatedScss:
  - breakpoint
  - root
---

## Overview

Instead of hardcoding media-query pixel values in both Sass and JavaScript, `BreakpointManager` reads the active breakpoint name directly from the CSS custom property output by [`base/root`](/foundations/base/root/) and [`breakpoint`](/foundations/core/breakpoint/).

Register handlers with `.at(name).min(...)`, `.max(...)`, or `.only(...)` to run setup and teardown logic when crossing responsive thresholds, and inspect `resizeDirection` (`"up"` or `"down"`) when needed.

