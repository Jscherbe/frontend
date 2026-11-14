---
intro: Coordinates groups of native HTML <details> elements (such as .accordion stacks) via data-ulu-details-group, supporting exclusive onlyOneOpen behavior.
relatedScss:
  - accordion
---

## Overview

Native HTML `<details>` elements work independently out of the box. Wrapping a group of `<details>` elements in `<div data-ulu-details-group='{ "onlyOneOpen": true }'>` and calling `detailsGroupInit()` coordinates the group so that expanding one `<details>` item automatically closes any other open item in the same container.

Use the `childSelector` option (defaults to `":scope > details"`) when `<details>` elements are nested deeper or when specific items should be excluded from exclusive closing.

