---
title: Installation & Setup
weight: 10
---
Install `@ulu/frontend` via npm:

```bash
npm install @ulu/frontend
```

> **Peer Dependencies:** If your package manager does not install peer dependencies automatically, ensure `@floating-ui/dom`, `@ulu/utils`, and `swipe-listener` are installed when using UI modules that depend on them (such as popovers, tooltips, or sliders).

## JavaScript Imports

All JavaScript modules, classes, and utilities are exported from the single package entry point `@ulu/frontend` for tree-shaking and shared singleton state:

```javascript
import { dialogInit, tabsInit, updateSettings } from "@ulu/frontend";

dialogInit();
tabsInit();
```

## CSS / SCSS Imports

### Option 1: Pre-built CSS (Zero Configuration)

To use the default theme without a Sass build step, import the compiled stylesheet:

```javascript
import "@ulu/frontend/style.css";
```

### Option 2: SCSS System (Custom Theming)

To configure colors, typography, layout tokens, and components before generating CSS, import the SCSS modules:

```scss
@use "@ulu/frontend/scss" as ulu;
@use "@ulu/frontend/scss/stylesheets/full";
```

## Next Steps

- Configure Sass `loadPaths` in **[Recommended Project Setup](/guide/recommended-setup/)**.
- Learn how the local `_ulu.scss` hub and `set()` mixins work in **[SCSS System & Theming](/guide/theming/)**.
- Learn how `data-ulu-*` behaviors work in **[JavaScript System](/guide/javascript-system/)**.
