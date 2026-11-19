---
title: Guide
weight: 0
iconClass: fas fa-book
---
**`@ulu/frontend`** is a modular SCSS and JavaScript toolkit built around three architectural principles:

1. **Full System or À La Carte:** Import the complete system (~19kb CSS / ~20kb JS gzipped) or tree-shake individual SCSS modules and JavaScript exports.
2. **Styling-Agnostic JavaScript:** Interactive behaviors bind to `data-ulu-*` attributes rather than CSS classes, allowing one JS controller to power multiple visual components or custom markup.
3. **Configuration Before Output:** SCSS modules are configured via `set()` mixins before any CSS rules are emitted, with components inheriting shared tokens from core primitives (`color`, `typography`, `element`, `layout`, `units`, `themes`).

## Guide Topics

- **[Installation & Setup](/guide/installation/):** Installing the package and importing JS and CSS/SCSS.
- **[Recommended Project Setup](/guide/recommended-setup/):** Configuring Sass `loadPaths` in Vite for clean hub imports.
- **[JavaScript System](/guide/javascript-system/):** `data-ulu-*` initialization, manual class instantiation, global settings, and lifecycle events (`pageModified`).
- **[SCSS System & Theming](/guide/theming/):** The `_ulu.scss` hub pattern, namespace prefixes (`ulu.*`, `ulu.base-*`, `ulu.component-*`, `ulu.helper-*`), core fallback inheritance, and excluding unused modules.
- **[Theming (Light/Dark Mode)](/guide/theming-light-dark/):** Generating `:root` and `.theme-*` custom property tokens with `themes` and `cssvar`.
- **[Workflow: Using Components](/guide/using-components/):** End-to-end example connecting HTML markup, SCSS configuration, and JS behaviors.
- **[Advanced Guides](/guide/advanced/):** Authoring custom SCSS modules (`$-fallbacks`), creating JS components with `ComponentInitializer`, peer dependencies, and UMD usage.
