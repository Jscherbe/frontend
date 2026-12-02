---
intro: Outputs base container classes (.container*) and foundational flex layout utilities (.layout-flex*) at the top of the stylesheet so components and helpers can build on or override them.
---

## Overview

The `base/layout` module (`ulu.base-layout-styles()`) outputs two sets of structural classes in the Base layer:

1. **Page & Section Containers (`.container*`):** Generates classes for every entry in [`layout.$containers`](/foundations/core/layout/) (`ulu.layout-set-containers()`), applying centered `max-width`, responsive padding, and optional nested horizontal padding stripping (`"container-nested-no-padding": true`).
2. **Base Flex Layouts (`.layout-flex*`):** Outputs common flex container alignment patterns (`.layout-flex`, `.layout-flex-justified`, `.layout-flex-center`, `.layout-flex-center-all`, `.layout-flex-justify-end`, `.layout-flex-baseline`, `.layout-flex-end`, `.layout-flex-column`, `.layout-flex-column-center`) in the Base layer so component or helper rules can override them when needed.

For bottom-of-stylesheet width and max-width overrides (`.width-*`, `.max-width-*`), see [`helpers/layout`](/foundations/helpers/layout/).

