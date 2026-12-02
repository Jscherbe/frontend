---
title: Theming (Light/Dark Mode)
weight: 35
---
The [`themes`](/foundations/core/themes/) (Core) and [`themes`](/foundations/base/themes/) (Base) modules generate CSS Custom Properties (`--ulu-*`) scoped to `:root` and `.theme-<name>` classes, paired with the [`theme-toggle`](/javascript/ui/theme-toggle/) JavaScript module for runtime switching.

## 1. Define Theme Tokens

In `src/scss/config/_themes.scss`, define a property-centric map of tokens using `ulu.themes-set-tokens()`:

```scss
@use "@ulu/frontend/scss" as ulu;

@include ulu.themes-set-tokens((
  "color-background": (
    "light": #ffffff,
    "dark": #121212
  ),
  "color-type": (
    "light": #222222,
    "dark": #eeeeee
  )
));
```

## 2. Configure Theme Behavior (Optional)

Configure default theme names, native CSS `color-scheme` mappings, and inverse pairs (`ulu.themes-set()`), plus base utility output (`ulu.base-themes-set()`):

```scss
@include ulu.themes-set((
  "default": "light",
  "inverses": (
    "light": "dark",
    "dark": "light"
  )
));

@include ulu.base-themes-set((
  "output-inverse": true
));
```

## 3. Map Tokens into the Color Palette

Reference generated custom properties in your [`color`](/foundations/core/color/) configuration using [`ulu.cssvar-use()`](/foundations/core/cssvar/):

```scss
// src/scss/config/_color.scss
@use "@ulu/frontend/scss" as ulu;

@include ulu.color-set((
  "background": ulu.cssvar-use("color-background"),
  "type": ulu.cssvar-use("color-type")
));
```

## 4. Output CSS & Wire Up Toggle

When `@use "@ulu/frontend/scss/stylesheets/base-styles"` (or `full`, or `@include ulu.base-themes-styles()`) runs, it outputs:

```css
:root, .theme-light {
  color-scheme: light;
  --ulu-color-background: #ffffff;
  --ulu-color-type: #222222;
}

.theme-dark {
  color-scheme: dark;
  --ulu-color-background: #121212;
  --ulu-color-type: #eeeeee;
}
```

### Contextual Utilities
- **`.theme-inverse`:** Flips all theme tokens to the configured inverse theme inside a section (`light` &rarr; `dark` or `dark` &rarr; `light`).
- **`.theme-dark-fake`:** Applies a CSS `invert(1) hue-rotate(180deg)` filter to non-themeable media (like raster charts or embeds) only when inside an active dark color scheme.
- **[`theme-toggle` (JS)](/javascript/ui/theme-toggle/):** Add `data-ulu-theme-toggle` to a button and call `themeToggleInit()` to handle user toggles, `prefers-color-scheme` detection, and `localStorage` persistence.

---

**Next:** [JavaScript System &rarr;](/guide/javascript-system/)
