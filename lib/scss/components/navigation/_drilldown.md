---
intro: Layout and directional slide transition styles for stacking N-level drilldown navigation panels.
relatedJs:
  - drilldown
---

## Architecture: Layout & Transitions Only

The `.drilldown` SCSS module is intentionally styling-agnostic regarding panel contents. It handles:

- **Single-cell CSS Grid stacking** (`.drilldown` + `.drilldown__panel`) so the container naturally sizes to the active panel while allowing the active and exiting panels to slide smoothly past each other.
- **Directional slide transitions** driven by `.is-forward`, `.is-backward`, `.is-active`, and `.is-exiting` classes, opted in under `@media (prefers-reduced-motion: no-preference)`.
- **Optional header & back-button hooks** (`.drilldown__header` and `.drilldown__back`) that compose cleanly with [`.menu-stack`](/scss/components/navigation/menu-stack/), [`.button`](/scss/components/elements/button/), or custom markup.

Interactive panel stack navigation, `inert` management, focus restoration, and `<dialog>` close reset behavior are provided by the [`drilldown`](/javascript/ui/drilldown/) JavaScript module (`drilldownInit()`).

