---
title: Print
weight: 35
iconClass: fas fa-print
layout: default
intro: Base print resets, print visibility helpers (.no-print, .print-only), and JavaScript helpers for expanding interactive widgets before printing.
---

## Setup

```scss
@use "@ulu/frontend/scss" as ulu;

// Base — print media resets (top of stylesheet)
@include ulu.base-print-styles();

// Helpers — .no-print and .print-only utility classes (bottom of stylesheet)
@include ulu.helper-print-styles();
```

```js
import { printInit, printDetailsInit } from "@ulu/frontend";

// Optional: expand <details> and prepare interactive elements before printing
printInit();
printDetailsInit();
```

## How Print Support Works

While most components print cleanly via the base [`print`](/foundations/base/print/) stylesheet, interactive or collapsible components (such as native `<details>` accordions or dialogs) often need DOM adjustments before printing.

- Use `.no-print` to hide navigation, toolbars, or interactive controls in print output.
- Use `.print-only` to reveal print-specific headers or URLs.
- Initialize [`print`](/javascript/ui/print/) and [`print-details`](/javascript/ui/print-details/) to automatically expand collapsible sections when the user triggers print.

## Layer Modules

- **Base:** [`base/print`](/foundations/base/print/) (`ulu.base-print-*`).
- **Helpers:** [`helpers/print`](/foundations/helpers/print/) (`ulu.helper-print-*`).
- **JavaScript:** [`print`](/javascript/ui/print/) and [`print-details`](/javascript/ui/print-details/).

