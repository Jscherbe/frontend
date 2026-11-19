---
title: Modular Theming & UI Toolkit
intro: Lightweight, Styling-Agnostic JavaScript, Configurable SCSS, Built for Full Themes or À La Carte Use
---

**`@ulu/frontend`** is a modular SCSS and JavaScript frontend toolkit designed for building custom themes, accessible UI components, and responsive layouts with minimal overhead. Use the complete system together for a tiny footprint, or pick individual SCSS modules and JavaScript behaviors à la carte.

<div class="callout margin-bottom-medium">

**Quick Start:** Browse the **[Explore UI Library](/explore/)** showcase to see all components, base typography, and helpers in one place, start with the **[Installation & Setup](/guide/installation/)** guide, or jump straight into the **[Sass Documentation](/sass/)** and **[JavaScript Documentation](/javascript/)**.

</div>

## Explore the Documentation

- **[Explore Visual Showcase](/explore/)**: Compact visual catalog of all base typography & elements, UI components, paired JavaScript behaviors, and utility helpers with live interactive previews and instant filtering.
- **[Guides](/guide/)**: Step-by-step walkthroughs covering [Installation](/guide/installation/), [Recommended Project Setup](/guide/recommended-setup/), [SCSS System & Theming](/guide/theming/), [Light/Dark Mode](/guide/theming-light-dark/), [JavaScript System](/guide/javascript-system/), and [Using Components & Behaviors](/guide/using-components/).
- **[Sass System & Components](/sass/)**: Interactive live demos, architectural overviews, Paired JavaScript Behavior callouts, and SassDoc API references across **[Core](/sass/core/)**, **[Base](/sass/base/)**, **[Components](/sass/components/)**, and **[Helpers](/sass/helpers/)**.
- **[JavaScript API & Behaviors](/javascript/)**: Styling-agnostic UI controllers (`data-ulu-*`), core lifecycle utilities, DOM contracts, and JSDoc API references across **Core**, **UI**, and **Utils**.

---

## Lightweight & Tree-Shakable

The library is engineered for performance. Even when importing the entire system, the core bundles remain remarkably small:

- **JavaScript (UMD):** ~20kb (gzipped)
- **CSS (Full Bundle):** ~19kb (gzipped)

Because both the SCSS and JavaScript layers are strictly modular, your production footprint can be even smaller. Import only the SCSS modules and ES module exports (`@ulu/frontend`) your project uses and let your bundler tree-shake the rest.

## Decoupled Styles & Behaviors

Unlike monolithic frameworks that hardcode JavaScript controllers to specific CSS class names, `@ulu/frontend` intentionally separates **visual presentation (SCSS)** from **interactive behavior (JavaScript)**:

- **General-Purpose JS Controllers:** JavaScript behaviors bind via `data-ulu-*` attributes (such as `data-ulu-dialog`, `data-ulu-details-group`, `data-ulu-proxy-click`, and `data-ulu-tablist`) rather than visual classes.
- **Many-to-Many Flexibility:** A single JS behavior can power multiple visual components (for example, [`proxy-click`](/javascript/ui/proxy-click/) powers clickable [Cards](/sass/components/elements/card/), [Tile Grids](/sass/components/elements/tile-grid/), and [Data Tables](/sass/components/lists/data-table/)), or a single visual component can combine multiple JS behaviors (such as [Modal](/sass/components/collapsible/modal/) using [`dialog`](/javascript/ui/dialog/) and [`modal-builder`](/javascript/ui/modal-builder/)).
- **Use Together or Independently:** Drop Ulu's JavaScript behaviors onto completely custom markup and styling, or use Ulu's SCSS components with your own framework or native HTML elements. See **[Using Components & Behaviors](/guide/using-components/)** for a complete mapping.

## Configurable & Customizable

Every SCSS and JavaScript module follows a consistent configuration pattern—once you learn how to configure one module, you know how to configure all of them:

- **SCSS Configuration Modules (`set()`):** Configure typography scales, color palettes, spacing, and component tokens *before* any CSS is emitted. Nothing is output until you call a module's `styles()` mixin or import a stylesheet module. See **[SCSS System & Theming](/guide/theming/)**.
- **Foundational Design System:** Start by setting your palette in [`color`](/sass/core/color/) and type scale in [`typography`](/sass/core/typography/), then fine-tune individual components as needed.
- **CSS Custom Properties & Multi-Theme Support:** Use the [`cssvar`](/sass/core/cssvar/) and [`themes`](/sass/core/themes/) modules (paired with the [`theme-toggle`](/javascript/ui/theme-toggle/) JS behavior) to orchestrate `:root` and `.theme-*` design tokens for seamless light, dark, and inverted theme contexts. See **[Theming (Light/Dark Mode)](/guide/theming-light-dark/)**.
- **Adjustable Selectors:** Component selectors are managed through the [`selector`](/sass/core/selector/) lookup module so you can rename classes globally to avoid collisions when integrating into legacy or third-party stylesheets.

## Breakpoint Management System

Define named responsive breakpoints once and share them across both SCSS and JavaScript:

- **Below, Above, or Between Breakpoints:** Author clean media queries using [`breakpoint`](/sass/core/breakpoint/) mixins (`breakpoint-min`, `breakpoint-max`, `breakpoint-between`, or directional `breakpoint.from()`).
- **CSS-to-JS Synchronization:** Export your SCSS breakpoints via custom properties on `:root` and consume them dynamically in JavaScript with the [`breakpoints`](/javascript/ui/breakpoints/) UI module to trigger responsive layout logic when crosses occur.

## Print Support

While most components print cleanly via the base [`print`](/sass/base/print/) stylesheet, interactive or collapsible components (such as native `<details>` accordions or dialogs) often require DOM adjustments before printing. The JavaScript [`print`](/javascript/ui/print/) and [`print-details`](/javascript/ui/print-details/) modules provide utilities to expand collapsible content and prepare views automatically for print output.

## Unified Docs & AI Agent Support (`@ulu/mcp`)

Every component and module page in this documentation site combines:

1. **Overview & Demos:** Architectural guidance, live rendered HTML examples with source code inspection, and **Paired JavaScript Behavior** / **Toolkit Usage & DOM Contract** callouts showing how SCSS and JS connect.
2. **Deep API Reference:** Complete SassDoc (variables, `set()` options, mixins, functions) and JSDoc (public `@ulu/frontend` exports, constructor options, methods) generated directly from source comments.
3. **Model Context Protocol (`@ulu/mcp`):** During build, the documentation graph compiles into structured MCP provider data (`dist/mcp-data.json`), giving AI coding assistants instant access to module overviews, HTML demo snippets, required `data-ulu-*` attributes, and API signatures without reading the entire source tree into context.
