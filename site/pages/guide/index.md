---
title: Guide
weight: 0
iconClass: fas fa-book
since: "0.0.1"
---
**`@ulu/frontend`** is a modular SCSS and JavaScript toolkit built around three architectural principles:

1. **Full System or À La Carte:** Import the complete system (~19kb CSS / ~20kb JS gzipped) or tree-shake individual SCSS modules and JavaScript exports.
2. **Styling-Agnostic JavaScript:** Interactive behaviors bind to `data-ulu-*` attributes rather than CSS classes, allowing one JS controller to power multiple visual components or custom markup.
3. **Configuration Before Output:** SCSS modules are configured via `set()` mixins before any CSS rules are emitted, with components inheriting shared tokens from [Core](/scss/core/).

## Getting Started

1. **[Installation](/guide/installation/):** Install the package and import JS and CSS/SCSS.
2. **[How It Works](/guide/how-it-works/):** End-to-end example connecting HTML markup, SCSS configuration, and JS behaviors.
3. **[Config & Theming](/guide/theming/):** The `_ulu.scss` hub pattern, [module naming](/guide/theming/#module-naming) (`ulu.<group>-<module>-<action>()`), fallback inheritance, and choosing included modules.
4. **[Advanced Guides](/guide/advanced/):** Authoring custom SCSS modules, creating JS components with `ComponentInitializer`, dependent libraries, UMD usage, and AI/MCP support.

## Topic Guides

- **[Recommended Project Setup](/guide/recommended-setup/):** Configuring Sass `loadPaths` in Vite for clean hub imports.
- **[Theming (Light/Dark Mode)](/guide/theming-light-dark/):** Generating `:root` and `.theme-*` custom property tokens with `themes` and `cssvar`.
- **[JavaScript System](/guide/javascript-system/):** `data-ulu-*` initialization, manual class instantiation, global settings, and lifecycle events (`pageModified`).

---

**Next:** [Installation &rarr;](/guide/installation/)
