---
intro: Outputs width (.width-*) and max-width (.max-width-*) helper classes backed by --ulu-width-* and --ulu-max-width-* custom properties at the bottom of the stylesheet.
---

## Overview

While [`base/layout`](/foundations/base/layout/) outputs structural page containers (`.container*`) and base flex classes (`.layout-flex*`) at the top of the stylesheet, `ulu.helper-layout-styles()` outputs explicit sizing override classes at the bottom of the stylesheet:

- **Fixed Width Helpers (`.width-{name}`):** Emits `.width-{name}` (`width: var(--ulu-width-{name}); max-width: 100%;`) for every entry in [`layout.$widths`](/foundations/core/layout/) with `"helper-class": true` (by default `small-x`, `small`, `medium`, and `large`). If `"match-font-size": true` is set on a width entry, it also sets `font-size` to match the width (useful for icon sizing).
- **Max-Width Helpers (`.max-width-{name}`):** Emits `.max-width-{name}` (`max-width: var(--ulu-max-width-{name});`) for every entry in `layout.$max-widths` with `"helper-class": true` (by default `small`, `medium`, and `large`).

