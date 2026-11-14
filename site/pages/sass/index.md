---
title: Sass API
weight: 20
iconClass: fab fa-sass
layout: default
---

The `@ulu/frontend` Sass library is organized into modular `@use` packages. Each module can be configured before outputting CSS by calling its `set()` mixin (or via the forwarded `ulu.<module>-set()` mixin when using the hub pattern) and passing a map of options you want to customize.

## Organization

**Modules are organized into the following layers:**

- **[Core](/sass/core/):** Root-level foundational modules (e.g., `@ulu/frontend/scss/breakpoint`, `color`, `typography`, `cssvar`, `themes`, `selector`). Core modules provide configuration registries, functions, and mixins used throughout the rest of the library and **never output CSS on their own**.
- **[Base](/sass/base/):** Top-of-stylesheet foundational styles including CSS reset/normalize, `:root` custom property output, default HTML element formatting, shared `@keyframes`, and print resets.
- **[Components](/sass/components/):** Self-contained visual UI components organized into functional categories (**[Collapsible](/sass/components/collapsible/)**, **[Editorial](/sass/components/editorial/)**, **[Elements](/sass/components/elements/)**, **[Feedback](/sass/components/feedback/)**, **[Forms](/sass/components/forms/)**, **[Layout](/sass/components/layout/)**, **[Lists](/sass/components/lists/)**, and **[Navigation](/sass/components/navigation/)**). Each component page includes live demos, Paired JavaScript Behavior badges, and its full SCSS API reference.
- **[Helpers](/sass/helpers/):** Bottom-of-stylesheet single-purpose utility classes (color, display, layout, typography, units, and visibility overrides) designed to take precedence over base and component rules.
- **Stylesheets:** Convenience entry points (`@ulu/frontend/scss/stylesheets/full`, `base-styles`, `component-styles`, `helper-styles`) that output an entire layer's styles in one `@use` statement. See the **[SCSS System & Theming](/guide/theming/)** guide for recommended setup patterns.

## Property/Argument Types

Throughout the Sass API documentation the following types of arguments are annotated:

- **{String}**: Unstructured text.
- **{Number}**: Numeric values.
- **{List}**: Ordered collection of items.
- **{Map}**: Unordered collection of key-value pairs.
- **{Boolean}**: True or false values.
- **{Color}**: Represents color values (e.g., `#fff`, `rgb(255, 255, 255)`).
- **{Dimension}**: Represents measurements (e.g., `10px`, `2rem`).
- **{Time}**: Represents time values (e.g., `2s`, `100ms`).
- **{Angle}**: Represents angle values (e.g., `45deg`, `1rad`).
- **{CssValue}**: Represents values specific to CSS properties (e.g., border value, box shadow value).
- **{Gradient}**: Represents gradient values (e.g., `linear-gradient`, `radial-gradient`).

## Design Decisions

### Adjustable Selectors

Components and other selectors in the system can be changed to avoid conflicts with pre-existing selectors, especially when working within a different base theme. This design approach offers flexibility, allowing the stylesheet to be used as a complete theme or as individual components as needed. This adaptability is crucial, as project requirements, client preferences, legacy systems, budget constraints, and other factors may limit the extent to which a theme can be customized. By making selectors changeable, you can leverage the same tool across diverse project types, selecting and applying only the necessary components.

The core [`selector`](/sass/core/selector/) module manages selectors as a centralized lookup system. This way, no matter where you request a selector (in the component itself or in a custom module created for your theme), it resolves to the configured selector.

### Why not make everything mixins?

By using a combination of mixins and components, we can create a flexible and efficient CSS architecture. Mixins provide reusable style blocks for common elements, while components encapsulate the complete styling for specific UI elements. This approach allows for customization and variation within components, reducing the need for multiple copies of the same component. Additionally, components can be easily extended with site-specific styles, ensuring a consistent and maintainable design system.

### Minimalist Configuration Approach

We've intentionally kept the configuration simple and static. This allows for maximum flexibility and customization. For instance, the color palette is deliberately basic, avoiding pre-defined themes.

Instead of imposing assumptions, we provide a foundation upon which you can build your own complex theme systems. You can define base colors, typography, and other foundational elements in your theme system, then map those tokens into Ulu's configuration via [`color`](/sass/core/color/), [`typography`](/sass/core/typography/), [`cssvar`](/sass/core/cssvar/), and [`themes`](/sass/core/themes/).
