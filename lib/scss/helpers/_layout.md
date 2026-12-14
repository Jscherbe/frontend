---
intro: Outputs width (.width-*) and max-width (.max-width-*) helper classes backed by --ulu-width-* and --ulu-max-width-* custom properties at the bottom of the stylesheet.
---

## Overview

While [`base/layout`](/scss/base/layout/) outputs structural page containers (`.container*`) at the top of the stylesheet, `ulu.helper-layout-styles()` outputs explicit sizing override classes at the bottom of the stylesheet:

- **Fixed Width Helpers (`.width-{name}`):** Emits `.width-{name}` (`width: var(--ulu-width-{name}); max-width: 100%;`) for every entry in [`layout.$widths`](/scss/core/layout/) with `"helper-class": true`. If `"match-font-size": true` is set on a width entry, it also sets `font-size` to match the width (useful for icon sizing).
- **Max-Width Helpers (`.max-width-{name}`):** Emits `.max-width-{name}` (`max-width: var(--ulu-max-width-{name});`) for every entry in `layout.$max-widths` with `"helper-class": true`.

## Default Layout Helper Classes

| Category | Class | Default Value |
| :--- | :--- | :--- |
| **Fixed Width** | `.width-small-x` | `6rem` (`max-width: 100%`) |
| **Fixed Width** | `.width-small` | `8rem` (`max-width: 100%`) |
| **Fixed Width** | `.width-medium` | `16rem` (`max-width: 100%`) |
| **Fixed Width** | `.width-large` | `32rem` (`max-width: 100%`) |
| **Max-Width** | `.max-width-small` | `20rem` |
| **Max-Width** | `.max-width-medium` | `40rem` |
| **Max-Width** | `.max-width-large` | `60rem` |

For `width: 100%` (`.full-width`) and `height: 100%` (`.full-height`), see [`helpers/utilities`](/scss/helpers/utilities/).
