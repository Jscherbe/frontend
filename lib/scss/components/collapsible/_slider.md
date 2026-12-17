---
intro: Single-slide carousel component supporting fade and horizontal slide transitions, touch swipe gestures, previous/next controls, and dot pagination.
relatedJs:
  - slider
---

## Usage & DOM Contract

The `.slider` SCSS component styles the slider container (`.slider`), optional control positioning context (`.slider__control-context`), slide list (`.slider__track`), and individual slides (`.slider__slide`), along with the JavaScript-generated arrow controls (`.Slider__controls`, `.Slider__control-button`) and pagination dots (`.Slider__nav`, `.Slider__nav-button`).

Interactive slide management is provided by the [`slider`](/javascript/ui/slider/) JavaScript module (`sliderInit()`), which binds to `data-ulu-slider` and its child attributes:
- `data-ulu-slider-track-container` (required; viewport crop container, e.g., `.slider__track-crop`)
- `data-ulu-slider-track` & `data-ulu-slider-slide` (required; slide list and individual slides)
- `data-ulu-slider-control-context` (optional; container where generated previous/next controls are appended, e.g., `.slider__control-context`, defaults to the root `data-ulu-slider` element)

Previous/next controls and dot pagination are generated automatically by the `Slider` class and do not need to be authored in the HTML.

For multi-item horizontal scrolling tracks (such as scrolling a row of cards), use [`scroll-slider`](/scss/components/collapsible/scroll-slider/) instead.

