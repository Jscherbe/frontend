---
intro: Outputs foundational HTML element styles (body, p, a, hr, code, details/summary, and unstyled lists) so components start from a clean, accessible baseline.
---

## Overview

The `base/elements` module (`ulu.base-elements-styles()`) establishes sensible element defaults across the document while avoiding heavy opinionated styles that UI components would otherwise have to reset:

- **Typography & Margins Reset on Headings and Lists:** `h1`–`h6`, `ul`, `ol`, and `li` have margins, padding, and list-style stripped by default so navigation menus, cards, and UI widgets don't need resets. Use [`.h1`–`.h6`](/foundations/base/typography/) for standalone headings and [`.wysiwyg`](/components/editorial/wysiwyg/) for rich-text prose regions.
- **Body & Paragraphs:** `body` applies the base font scale (`"base"`) using relative units (`rem`/`em`) to respect user browser font-size preferences, while `<p>` receives the configured `margin-bottom`.
- **Links (`a`) & Horizontal Rules (`hr`):** Links use `ulu.element-link-defaults()` (configurable via `link`, `link-hover`, and `link-visited`), and `<hr>` uses `ulu.element-get-rule-style()`.
- **Native `<details>` Animation:** Open `<details>` elements automatically animate their content using `details-animation` (`UluFadeInDown 350ms ease-in-out` by default) on screen media.

