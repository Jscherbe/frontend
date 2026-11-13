---
intro: Foundational accessible disclosure class managing trigger/content ARIA attributes, keyboard dismissal, focusout handling, and active state classes.
relatedScss:
  - accordion
  - popover
---

## Overview

`Collapsible` is the low-level disclosure engine used across `@ulu/frontend` (including as the base class for [`Popover`](/javascript/ui/popover/)).

Unlike native `<details>` elements (which are managed in groups by [`details-group`](/javascript/ui/details-group/)), `Collapsible` connects any arbitrary `trigger` and `content` DOM nodes, automatically wiring `aria-controls`, `aria-labelledby`, `aria-expanded`, `.is-active` state classes, and optional `clickOutsideCloses`, `focusoutCloses`, and `escapeCloses` behaviors.

