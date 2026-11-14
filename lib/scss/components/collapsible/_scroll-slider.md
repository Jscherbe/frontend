---
intro: Horizontal overflow-scrolling track for card sets, media strips, and multi-item carousels with native touch scrolling and paginated arrow controls.
relatedJs:
  - scroll-slider
  - overflow-scroller
  - overflow-scroller-pager
---

## Overview

Unlike [`slider`](/sass/components/collapsible/slider/) (which shows one active slide at a time), `.scroll-slider` uses native horizontal CSS overflow scrolling (`overflow-x: auto`) enhanced with previous/next arrow controls.

When initialized with [`scrollSliderInit()`](/javascript/ui/scroll-slider/) via `data-ulu-scroll-slider`:
- **[`OverflowScroller`](/javascript/ui/overflow-scroller/)** injects previous/next buttons into `[data-ulu-scroll-slider-control-context]` and disables them automatically when the track reaches the start or end.
- **[`overflowScrollerCreatePager`](/javascript/ui/overflow-scroller-pager/)** measures how many `[data-ulu-scroll-slider-slide]` items fit in the viewport and scrolls by a full page of visible items on each click.
