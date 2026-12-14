---
intro: Outputs base container classes (.container*) at the top of the stylesheet so components and helpers can build on or override them.
---

## Overview

The `base/layout` module (`ulu.base-layout-styles()`) outputs structural container classes in the Base layer:

- **Page & Section Containers (`.container*`):** Generates classes for every entry in [`layout.$containers`](/scss/core/layout/) (by default `.container`, configurable via `ulu.layout-set-containers()`), applying centered `max-width`, responsive padding, and optional nested horizontal padding stripping (`"container-nested-no-padding": true`, which strips left/right padding on any `.container*` nested inside another `.container*`).

> **Deprecated:** The legacy `.layout-flex*` classes have moved to `deprecated/base-layout-flex` and are replaced by the [`.pack`](/scss/components/layout/pack/) component. They are disabled by default (`"legacy-layout-flex": false`) and can be re-enabled for backwards compatibility with `ulu.base-layout-set(( "legacy-layout-flex" : true ))`.

For bottom-of-stylesheet width and max-width overrides (`.width-*`, `.max-width-*`), see [`helpers/layout`](/scss/helpers/layout/).
