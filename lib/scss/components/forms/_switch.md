---
intro: Styling for both standalone binary toggle switches and multi-option segmented control switch groups.
relatedJs:
  - switch
---

## Binary Toggle vs. Segmented Switch Group

The `.switch` component supports two related UI patterns:

1. **Standalone Binary Toggle (`.switch`):**
   - Pure CSS styling around a native `<input class="switch__input" type="checkbox" role="switch">` and visual thumb (`.switch__slider`). Requires no JavaScript.
2. **Segmented Control Group (`.switch--group` + `data-ulu-switch`):**
   - Groups a set of radio inputs or buttons into a pill-style segmented control with an animated sliding selection indicator.
   - Powered by the [`switch`](/javascript/ui/switch/) JavaScript module (`switchInit()`), which tracks the active option's width and offset to position the sliding background indicator.

