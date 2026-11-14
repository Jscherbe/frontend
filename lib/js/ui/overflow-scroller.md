---
intro: Manages horizontally scrollable tracks by injecting accessible previous/next control buttons and updating their disabled states based on scroll position.
relatedScss:
  - scroll-slider
  - table-scroller
  - nav-strip
---

## Overview

`OverflowScroller` attaches to any horizontally scrollable `track` element and injects a `<ul>` of previous/next control buttons into a `controls` container. It listens to `scroll`, `pageResized`, and `pageModified` events to automatically disable the previous button at the start of the track and the next button at the end.

Pair with [`overflow-scroller-pager`](/javascript/ui/overflow-scroller-pager/) (`overflowScrollerCreatePager`) or use the declarative [`scroll-slider`](/javascript/ui/scroll-slider/) module (`data-ulu-scroll-slider`) when scrolling discrete slide items.

