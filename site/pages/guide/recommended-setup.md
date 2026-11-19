---
title: Recommended Project Setup
weight: 15
---
For projects that customize the SCSS theme, add your local SCSS directory to your bundler's Sass `loadPaths`. This lets any stylesheet or component import your configured local hub (`@use "ulu"`) without relative path traversal (`../../../ulu`).

## Vite Configuration

In `vite.config.js`:

```javascript
import path from "path";
import { defineConfig } from "vite";

export default defineConfig({
  css: {
    preprocessorOptions: {
      scss: {
        loadPaths: [
          path.resolve(__dirname, "src/scss/")
        ],
        api: "modern-compiler",
        quietDeps: true
      }
    }
  }
});
```

With `loadPaths` configured, see **[SCSS System & Theming](/guide/theming/)** to set up your `src/scss/_ulu.scss` hub and `config/` partials.
