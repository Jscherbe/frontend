---
intro: Single-slide carousel component supporting fade and horizontal slide transitions, touch swipe gestures, previous/next controls, and dot pagination.
relatedJs:
  - slider
---

## Usage & DOM Contract

The `.slider` SCSS component styles the viewport crop container (`.slider__track-crop`), slide list (`.slider__track`), individual slides (`.slider__slide`), arrow buttons (`.slider__control-button`), and pagination dots (`.slider__nav`).

Interactive slide management is provided by the [`slider`](/javascript/ui/slider/) JavaScript module (`sliderInit()`), which binds to `data-ulu-slider` and its child attributes:
- `data-ulu-slider-track` & `data-ulu-slider-slide`
- `data-ulu-slider-previous` & `data-ulu-slider-next`
- `data-ulu-slider-nav` (automatically populated with accessible slide pagination buttons if empty)

For multi-item horizontal scrolling tracks (such as scrolling a row of cards), use [`scroll-slider`](/sass/components/collapsible/scroll-slider/) instead.

