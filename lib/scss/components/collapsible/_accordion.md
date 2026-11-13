---
intro: Outputs accordion component styles that work with native HTML <details> disclosures or custom collapsible markup.
relatedJs:
  - details-group
  - collapsible
  - print-details
---

## Choosing a Behavior Pattern

The `.accordion` SCSS component styles the disclosure container (`.accordion`), toggle header (`.accordion__summary`), animated state icon (`.accordion__icon`), and panel body (`.accordion__content`).

Depending on your markup and UX requirements, pair `.accordion` with one of the following JavaScript behaviors:

- **Native `<details>` (Zero JS):** Use `<details class="accordion">` and `<summary class="accordion__summary">` when panels can open and close independently.
- **Exclusive Accordion Group ([`details-group`](/javascript/ui/details-group/)):** Wrap multiple `<details class="accordion">` elements in `<div data-ulu-details-group='{ "onlyOneOpen": true }'>` and call `detailsGroupInit()` so opening one item automatically closes siblings.
- **Print Expansion ([`print-details`](/javascript/ui/print-details/)):** Call `printDetailsInit()` to automatically expand closed `<details>` elements when the user prints the page.
- **Custom Non-`<details>` Markup ([`collapsible`](/javascript/ui/collapsible/)):** If you cannot use `<details>`/`<summary>`, instantiate `Collapsible` (which toggles `.is-active`, `aria-expanded`, and `aria-controls`).

