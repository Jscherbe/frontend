---
intro: Side-by-side or stacked media-and-text layout component with decoupled visual ordering and responsive alignment presets.
---

## Overview

`.graphic-text-group` pairs a graphic/media container (`.graphic-text-group__graphic`) with a text body (`.graphic-text-group__text`).

- **Decoupled Visual Order:** Uses CSS `order` so the heading/text can remain first in the DOM for screen-reader and document outline hierarchy even when the graphic is visually positioned on the left, right, or top.
- **Alignment & Stacking:** Supports vertical alignment modifiers (`start`, `center`, `baseline`, `end`) and responsive breakpoint modifiers that stack the media and text cleanly on smaller viewports.

