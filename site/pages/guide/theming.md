---
title: SCSS System & Theming
weight: 30
---
`@ulu/frontend` uses a **Configuration Module (`set()`)** pattern: you configure core design tokens and component maps *before* outputting CSS, rather than overriding selectors afterward.

## Consumption Methods

### 1. The Local Hub Pattern (Recommended)

The main entry point (`@ulu/frontend/scss`) forwards every module in the library under a single namespace. By creating a local `src/scss/_ulu.scss` file that forwards the library and loads your `config/` directory, every file in your project gets your configured theme with `@use "ulu"`.

```text
src/scss/
├── _ulu.scss          # Forwards @ulu/frontend/scss and loads config/
├── styles.scss        # Outputs base, component, custom, and helper styles
└── config/
    ├── _index.scss    # @use each config partial below
    ├── _color.scss
    ├── _typography.scss
    ├── _element.scss
    ├── _layout.scss
    ├── _components.scss
    └── ...
```

**`src/scss/_ulu.scss`:**
```scss
@forward "@ulu/frontend/scss";
@use "config";
```

**`src/scss/config/_color.scss`:**
```scss
@use "@ulu/frontend/scss" as ulu;

@include ulu.color-set((
  "primary": #0055aa,
  "accent": #0088cc
));
```

**`src/scss/styles.scss`:**
Interleave the pre-built layer stylesheets with your project's own styles so utility helpers always remain at the bottom of the cascade:

```scss
@use "ulu";

// 1. Base resets & HTML elements
@use "@ulu/frontend/scss/stylesheets/base-styles";
@use "base"; // Your project's custom base styles

// 2. UI Components
@use "@ulu/frontend/scss/stylesheets/component-styles";
@use "components"; // Your project's custom components

// 3. Override Helpers (kept at the bottom of the stylesheet)
@use "@ulu/frontend/scss/stylesheets/helper-styles";
```

*(If you don't need to interleave custom project layers, `@use "@ulu/frontend/scss/stylesheets/full";` outputs Base, Components, and Helpers in one import.)*

### 2. Direct Module Usage (À La Carte)

If you only want a few modules without the hub, import them directly:

```scss
@use "@ulu/frontend/scss/element";
@use "@ulu/frontend/scss/components/button";

@include button.styles();
```

---

## Hub Namespace Prefixes

When importing `@ulu/frontend/scss` (or your local `"ulu"` hub), members are prefixed according to their layer in [`lib/scss/_index.scss`](/sass/):

| Layer | Hub Prefix | Examples |
| :--- | :--- | :--- |
| **[Core](/sass/core/)** | `ulu.<module>-*` | `ulu.color-set()`, `ulu.typography-size()`, `ulu.element-get()`, `ulu.breakpoint-min()` |
| **[Base](/sass/base/)** | `ulu.base-<module>-*` | `ulu.base-root-set()`, `ulu.base-elements-set()`, `ulu.base-styles()` |
| **[Components](/sass/components/)** | `ulu.component-<module>-*` | `ulu.component-card-set()`, `ulu.component-modal-set()`, `ulu.component-styles()` |
| **[Helpers](/sass/helpers/)** | `ulu.helper-<module>-*` | `ulu.helper-display-set()`, `ulu.helper-styles()` |

---

## Core Modules & Fallback Inheritance

Components do not hardcode visual values in isolation. Instead, components use a fallback lookup system (`$-fallbacks`) that pulls defaults from the **[Core](/sass/core/)** modules unless you override a specific key on the component:

- **Palette & Theme Tokens:**
  - **[`color`](/sass/core/color/):** Central palette and semantic color map (`type`, `background`, `accent`, `rule-light`, etc.) referenced by name across all modules.
  - **[`cssvar`](/sass/core/cssvar/) & [`themes`](/sass/core/themes/):** Custom property helpers and multi-theme (`:root` / `.theme-dark`) token generation.
- **Typography & Spacing:**
  - **[`typography`](/sass/core/typography/):** Font families, weights, and responsive/fluid type scale (`small`, `base`, `large`, `h1`–`h6`).
  - **[`units`](/sass/core/units/):** Named spacing and sizing scale (`small`, `medium`, `large`) shared by components and utility classes.
- **Shared Visual Primitives:**
  - **[`element`](/sass/core/element/):** Global `border-radius`, `box-shadow`, `rule-style` (dividers/borders), focus outlines, and transition timings inherited by cards, modals, popovers, tables, and accordions.
  - **[`button`](/sass/core/button/) & [`form`](/sass/core/form/):** Core interactive control sizing, padding, and states.
- **Responsive Layout & Architecture:**
  - **[`breakpoint`](/sass/core/breakpoint/) & [`layout`](/sass/core/layout/):** Named viewport breakpoints, container widths/padding (`layout-set-containers`), and z-index layers.
  - **[`selector`](/sass/core/selector/):** Global class prefixing and selector remapping to avoid naming collisions.

Because of fallback inheritance, configuring `color`, `typography`, `element`, `layout`, `units`, and `breakpoint` first automatically themes the majority of the component library.

---

## Configuring Modules (`set()`)

Every module in **Core**, **Base**, **Components**, and **Helpers** exposes a `set()` mixin to override keys in its `$config` map before styles are generated:

```scss
// src/scss/config/_components.scss
@use "@ulu/frontend/scss" as ulu;

@include ulu.component-card-set((
  "horizontal-enabled": true,
  "overlay-enabled": true
));

@include ulu.component-modal-set((
  "background-color": ulu.cssvar-use("color-background"),
  "header-background-color": ulu.cssvar-use("color-header-background")
));
```

Check each module's **SCSS API** tab in the **[Sass Documentation](/sass/components/)** for its full `$config` map and available mixins.

---

## Controlling CSS Output: `set-excludes()` vs. `set-includes()`

When outputting styles via the stylesheet modules (`base-styles`, `component-styles`, `helper-styles`, or `full`) or the layer mixins (`ulu.base-styles()`, `ulu.component-styles()`, `ulu.helper-styles()`), each layer (`base`, `component`, `helper`) includes **all** of its modules by default.

You can control which modules are compiled into your final CSS in two ways inside your `config/` partials:

### 1. Include Everything, Selectively Exclude (`*-set-excludes`)

If your project uses most of the library, keep the default full list and pass a list of module names to exclude:

```scss
// src/scss/config/_components.scss
@use "@ulu/frontend/scss" as ulu;

@include ulu.component-set-excludes((
  "flipcard",
  "flipcard-grid",
  "scroll-slider"
));

// Works the same way for Base and Helpers:
@include ulu.base-set-excludes(("print"));
@include ulu.helper-set-excludes(("color"));
```

### 2. Define Only What You Need (`*-set-includes`)

If you want a minimal, à-la-carte stylesheet, use `set-includes()` (which defaults to `"overwrite"` mode) to replace the default list with only the modules your project uses:

```scss
// src/scss/config/_components.scss
@use "@ulu/frontend/scss" as ulu;

// Only these 4 components will be output by component-styles / ulu.component-styles()
@include ulu.component-set-includes((
  "button",
  "card",
  "modal",
  "tabs"
));

// Also available for Base and Helpers:
@include ulu.base-set-includes(("normalize", "root", "typography", "elements"));
@include ulu.helper-set-includes(("display", "utilities"));
```
