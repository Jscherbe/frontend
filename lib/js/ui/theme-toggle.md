---
intro: Toggles theme classes (such as .theme-light and .theme-dark) on the document root or targeted containers via [data-ulu-theme-toggle] and synchronized remote triggers.
relatedScss:
  - themes
---

## Overview

`themeToggleInit()` wires up `[data-ulu-theme-toggle]` buttons and `[data-ulu-theme-toggle-remote]` triggers to cycle between configured theme classes (such as `.theme-light` and `.theme-dark`):

- **Scoped or Page-Wide:** Target a specific container selector (`{ "target": "#my-container" }`) or toggle the global page theme (`data-ulu-theme-toggle-remote="page"`).
- **Synchronized Remotes & Labels:** Multiple toggle buttons sharing a `group` identifier stay synchronized automatically, updating their inner `[data-ulu-theme-toggle-icon]` and `[data-ulu-theme-toggle-label]` elements on state change.

