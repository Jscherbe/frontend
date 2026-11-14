---
intro: Core color management system providing semantic palette configuration, CSS custom property bindings, and color lookup functions used across all components and themes.
---

## How the Color System Works

Rather than hardcoding hex values inside components, `@ulu/frontend` references semantic color names (such as `"primary"`, `"background"`, `"type"`, `"link"`, `"rule-light"`, `"danger"`) through `ulu.color-get("name")`.

1. **Configuring the Palette (`ulu.color-set`):**
   Override or add palette colors in your project's Sass configuration before outputting styles:
   ```scss
   @use "@ulu/frontend/scss" as ulu;

   @include ulu.color-set((
     "primary": #0b5fff,
     "link": #0b5fff
   ));
   ```
2. **Reading Colors (`ulu.color-get`):**
   Returns the resolved color value (or CSS custom property reference when mapped to a theme token), allowing components to automatically adapt to light/dark themes.

