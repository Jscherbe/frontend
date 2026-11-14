---
intro: Manages active states across multiple section anchors and remote navigation indicators using a coordinated IntersectionObserver.
relatedScss:
  - nav-strip
  - menu-stack
---

## Overview

`ScrollAnchors` (`scrollAnchorsInit()`) observes target content sections (`[data-ulu-scroll-anchors-target]`) within a page or scrollable container (`[data-ulu-scroll-anchors]`) and synchronizes `.is-active` classes and state attributes onto matching navigation links or remote buttons (`[data-ulu-scroll-anchors-remote]`).

- **Anchor Links (`<a href="#section-id">`):** Automatically matched to target sections by ID.
- **Button Remotes (`data-ulu-scroll-anchors-remote="section-id"` or index-matched):** Allows `<button>` step indicators or pagination dots to smoothly scroll to sections without altering the browser URL hash.

