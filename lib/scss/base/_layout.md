---
intro: Outputs base container classes (.container*) at the top of the stylesheet so components and helpers can build on or override them.
---

## Overview

The `base/layout` module (`ulu.base-layout-styles()`) outputs structural container classes in the Base layer:

- **Page & Section Containers (`.container*`):** Generates classes for every entry in [`layout.$containers`](/scss/core/layout/) (`ulu.layout-set-containers()`), applying centered `max-width`, responsive padding, and optional nested horizontal padding stripping (`"container-nested-no-padding": true`).

> **Deprecated:** The legacy `.layout-flex*` classes have moved to `deprecated/base-layout-flex` and are replaced by the [`.pack`](/scss/components/layout/pack/) component. They remain enabled by default via `"legacy-layout-flex": true` for backwards compatibility and can be disabled with `ulu.base-layout-set(( "legacy-layout-flex" : false ))`.

For bottom-of-stylesheet width and max-width overrides (`.width-*`, `.max-width-*`), see [`helpers/layout`](/scss/helpers/layout/).
