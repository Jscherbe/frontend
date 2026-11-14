---
intro: Singleton runtime configuration store for sharing global defaults (such as icon classes, CSS custom property prefixes, and debug flags) across all JavaScript modules.
---

## Overview

The `settings` module maintains a shared singleton configuration object consumed across `@ulu/frontend` UI modules:

- **Updating Global Defaults (`updateSettings`):** Call `updateSettings({ iconClassClose: "...", cssvarPrefix: "ulu" })` at application startup before initializing UI components.
- **Lazy Dynamic References (`wrapSettingString`):** UI component `defaults` use `wrapSettingString("iconClassClose")` so that calling `updateSettings()` before component instantiation automatically updates the default icon classes used by [`modal-builder`](/javascript/ui/modal-builder/), [`overflow-scroller`](/javascript/ui/overflow-scroller/), and [`slider`](/javascript/ui/slider/).

