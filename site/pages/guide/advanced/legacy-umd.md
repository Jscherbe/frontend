---
title: Legacy & UMD Usage
weight: 40
since: "0.0.1"
---
In addition to the tree-shakable ES Module build (`@ulu/frontend`), the package ships a pre-built UMD script and CSS bundle for environments without a bundler.

## Package Entry Points (`dist/`)

1. **ESM (`dist/es/index.js`, package default `import`):** Tree-shakable ES module entry point for modern bundlers (Vite, Rollup, Webpack).
2. **UMD (`dist/umd/ulu-frontend.umd.js`, package `require`):** Browser/legacy bundle that exposes the global `ULU` object.
3. **Compiled CSS (`dist/umd/style.css`, exported as `@ulu/frontend/style.css`):** Pre-compiled default stylesheet.

## Direct Browser Usage (`<script>`)

```html
<link rel="stylesheet" href="/path/to/@ulu/frontend/dist/umd/style.css">
<script src="/path/to/@ulu/frontend/dist/umd/ulu-frontend.umd.js"></script>

<script>
  ULU.dialogInit();
</script>
```
