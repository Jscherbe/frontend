---
intro: Responsive CSS Grid layout system designed for arranging card components with consistent column sizing, gap presets, and equal-height stretches.
optionalJs:
  - proxy-click
---

## Overview

`.card-grid` distributes `.card` items evenly across responsive breakpoints without requiring manual column classes on every item.

- **Auto-Fit vs. Fixed Columns:** By default, the grid automatically wraps cards as viewport space changes. Column count presets and breakpoint modifiers allow locking specific column counts when needed.
- **Equal-Height Cards:** Pair `.card-grid` with `.card--fill` on child cards so card bodies and footers align across each row.
- **Spacing Presets:** Use `.card-grid--compact` or `.card-grid--large` to adjust the grid gap for dense or spacious layouts.

