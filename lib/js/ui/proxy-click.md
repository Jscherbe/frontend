---
intro: Routes pointer clicks anywhere on a container ([data-ulu-proxy-click]) to its primary inner link or button ([data-ulu-proxy-click-source]) while preserving accessible semantics and text selection.
relatedScss:
  - card
  - card-grid
  - data-list
  - scroll-slider
---

## Why Use `proxy-click`?

Wrapping an entire card or complex list row inside an `<a>` tag forces screen readers to announce the entire card's text content as a single verbose link label and prevents users from selecting text inside the card.

With `proxy-click`:
1. Place `data-ulu-proxy-click` on the outer container (e.g., `<article class="card" data-ulu-proxy-click>` or `<li class="data-list__item" data-ulu-proxy-click>`).
2. Place `data-ulu-proxy-click-source` on the single semantic `<a href="...">` or `<button>` inside the heading.
3. Call `proxyClickInit()`. Quick clicks (< 250ms) anywhere on the container trigger `.click()` on the source link, while click-and-drag gestures still allow normal text selection.

