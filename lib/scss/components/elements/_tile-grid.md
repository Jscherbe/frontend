---
intro: Responsive CSS Grid of uniform aspect-ratio tiles that automatically reflows or locks to fixed column counts across breakpoints.
---

## Overview

`.tile-grid` arranges interactive tiles (typically styled with [`tile-button`](/sass/components/elements/tile-button/) or `.button`) that share a consistent aspect ratio.

- **Reflowing Default:** Automatically fits as many tiles per row as the container width allows based on the configured minimum tile width.
- **Static Column Modifiers:** Supports fixed responsive column counts across breakpoints when a strict grid structure is preferred.
- **Image Overlays:** Combine with [`tile-grid-overlay`](/sass/components/elements/tile-grid-overlay/) when layering interactive tiles over a background image.

