---
intro: Deprecated layout classes (.layout-flex*) kept for backwards compatibility. Use the pack component instead. This module will be removed in a future version.
---

## Overview

The legacy `.layout-flex*` classes previously defined in `base/layout` have been moved to `deprecated/base-layout-flex`. New work should use the [`.pack`](/scss/components/layout/pack/) component instead.

## Enabling & Disabling

By default, `base/layout` still outputs `.layout-flex*` in the Base layer via `deprecated/base-layout-flex` (`"legacy-layout-flex": true`).

- **Opt out now (recommended for new projects):**

```scss
@include ulu.base-layout-set(( "legacy-layout-flex" : false ));
```

- **Include manually (if disabled in `base/layout`):**

```scss
@include ulu.deprecated-base-layout-flex-styles();
```

## Migration from `.layout-flex*` to `.pack`

The legacy classes had **no gap**, and bare `.layout-flex` used the browser default `align-items: stretch`. Use the **Idiomatic equivalent** when cleaning up old manual margins, or the **Strict 1:1 visual parity** column to match legacy spacing exactly.

| Legacy class | Idiomatic equivalent | Strict 1:1 visual parity |
| --- | --- | --- |
| `.layout-flex` | `.pack` | `.pack.pack--stretch.pack--gap-none` |
| `.layout-flex-center` | `.pack` | `.pack.pack--gap-none` |
| `.layout-flex-justified` | `.pack.pack--justified` | `.pack.pack--justified.pack--stretch.pack--gap-none` |
| `.layout-flex-center-all` | `.pack.pack--center` | `.pack.pack--center.pack--gap-none` |
| `.layout-flex-justify-end` | `.pack.pack--end` | `.pack.pack--end.pack--stretch.pack--gap-none` |
| `.layout-flex-baseline` | `.pack.pack--baseline` | `.pack.pack--baseline.pack--gap-none` |
| `.layout-flex-end` | `.pack.pack--bottom` | `.pack.pack--bottom.pack--gap-none` |
| `.layout-flex-column` | `.pack.pack--stack` | `.pack.pack--stack.pack--gap-none` |
| `.layout-flex-column-center` | `.pack.pack--stack.pack--center` | `.pack.pack--stack.pack--center.pack--stretch.pack--gap-none` |

