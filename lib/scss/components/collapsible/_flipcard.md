---
intro: Interactive two-sided card component that reveals secondary content on its back face when flipped via the flipcard JavaScript module.
relatedJs:
  - flipcard
---

## Structure & Accessibility

A `.flipcard` consists of two faces inside a `[data-ulu-flipcard]` container:
- **Front face (`.flipcard__front` / `[data-ulu-flipcard-front]`):** Typically a heading element containing the primary title, optional cover image, and trigger text.
- **Back face (`.flipcard__back` / `[data-ulu-flipcard-back]`):** Secondary content revealed when the card flips.

When [`flipcardInit()`](/javascript/ui/flipcard/) runs, it injects accessible toggle buttons for both faces, manages `aria-expanded` and inert/focus states so keyboard users don't tab into hidden back-face content, and toggles the active flip state class.

To arrange multiple flipcards in a responsive grid with uniform aspect ratios, wrap them in the [`flipcard-grid`](/sass/components/collapsible/flipcard-grid/) component.

