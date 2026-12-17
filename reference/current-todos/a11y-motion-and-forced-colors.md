# Systemic Accessibility: Reduced Motion & Forced Colors

Cross-cutting accessibility and platform resilience pass across SCSS and JS to match ULU's **Accessibility First** and **5–10 year durability** principles (`reference/principles/overall-system-design.md`).

> **Why grouped together:** Both `prefers-reduced-motion` and `forced-colors` (Windows High Contrast Mode) are cross-cutting CSS media-feature foundations that touch the same set of animated and custom-styled components. Auditing and establishing conventions for both in a single coordinated pass avoids touching those component files twice.

---

## Project Context for Agents

- **Library scope:** Framework-agnostic SCSS + vanilla JS toolkit for CMS/traditional sites and companion libraries (e.g., `@ulu/frontend-vue`).
- **SCSS conventions (`README.dev.md`):**
  - Never use `&` string concatenation for BEM (`&__element`, `&--modifier`); always use `#{ $prefix }__element`.
  - Config properties follow `[subject]-[property]-[direction]` and modifier-specific keys start with the modifier name.
  - All modules follow `$config` + `set()` + `get()` + `styles()` pattern.
- **JS conventions:** Prefer semicolons, double quotes, spaces inside template literal braces (`${ value }`), capitalized JSDoc types (`String`, `Boolean`, `Number`), and SSR guards (`isBrowser()` from `@ulu/utils/browser/dom.js`).

---

## Part 1: Systemic `prefers-reduced-motion` Support

### Current State
Only a handful of files currently check `prefers-reduced-motion`:
- `lib/scss/base/_elements.scss` (line 63: `scroll-behavior: smooth`)
- `lib/scss/components/collapsible/_flipcard.scss` (lines 153, 181, 236 — note: mixes `no-preference` and bare `prefers-reduced-motion`)
- `lib/scss/components/navigation/_drilldown.scss` (line 86)
- `lib/js/ui/drilldown.js` (line 113: `window.matchMedia("(prefers-reduced-motion: reduce)").matches`)
- `lib/js/ui/slider.js` (line 126: `Slider.reduceMotion`)

### Missing / Unaudited Areas
Animated components that do **not** currently respect reduced motion:
- `lib/scss/components/feedback/_skeleton.scss` (infinite `UluPulse` animation)
- `lib/scss/components/feedback/_spoke-spinner.scss` (infinite `UluFadeOut` animation — note: spinners can either slow down substantially or remain subtle/static indicator)
- `lib/scss/components/collapsible/_modal.scss` (enter/exit animations & transitions)
- `lib/scss/components/collapsible/_popover.scss`
- `lib/scss/components/forms/_switch.scss` (thumb transition)
- `lib/scss/components/collapsible/_accordion.scss` & `lib/scss/base/_elements.scss` (`details-animation`)
- `lib/scss/base/_keyframes.scss`
- `lib/scss/components/navigation/_menu-stack.scss`, `_nav-strip.scss`, `_button.scss` (state transitions)

### Decisions Needed (Q&A Before Editing)
1. **Architecture:** Should ULU provide:
   - An SCSS mixin helper in `lib/scss/_utils.scss` (e.g., `utils.motion-safe { ... }` / `utils.motion-reduce { ... }`),
   - A CSS custom property multiplier / duration approach in `base/_root.scss` (e.g., `--ulu-motion-duration-scale`),
   - A global opt-in rule in `base/_elements.scss`, or
   - Explicit per-component `@media (prefers-reduced-motion: ...)` blocks using a shared helper?
2. **JS helper:** Extract a shared SSR-safe `prefersReducedMotion()` utility in `lib/js/utils/` so `drilldown.js`, `slider.js`, and future JS modules (like `toast`) don't duplicate `matchMedia` logic?
3. **Loading indicator behavior:** Under `prefers-reduced-motion: reduce`, should `skeleton` disable pulsing completely (static placeholder), and should `spoke-spinner` slow down (e.g., 4–6x slower) rather than freeze completely so loading state remains legible?

---

## Part 2: Forced Colors / Windows High Contrast (`@media (forced-colors: active)`)

### Current State
There are **zero** `forced-colors` rules anywhere in `lib/scss/`.

### High-Risk Components to Audit
In Forced Colors mode, browsers strip `background-color` and `box-shadow` and replace colors with system keywords (`Canvas`, `CanvasText`, `Highlight`, `ButtonText`, `GrayText`, `LinkText`). Components that rely on backgrounds, shadows, or CSS-drawn shapes without borders/system colors break visually:

- **Form controls (`lib/scss/_form.scss`, `lib/scss/components/forms/_switch.scss`):**
  - Custom checkboxes & radio buttons (checked state, checkmark stroke, radio dot, focus outline, disabled state).
  - `switch` track and thumb (thumb using `background-color` disappears unless bordered or using `forced-color-adjust` / `CanvasText` / `Highlight`).
- **Buttons & Focus Rings (`lib/scss/_button.scss`, `lib/scss/_element.scss`):**
  - Borderless solid-background buttons need a `transparent` border (so Forced Colors draws a visible button outline).
  - Focus indicators built with `box-shadow` disappear in Forced Colors; ensure `outline` (even `outline-color: transparent` fallback or standard outline) is preserved.
- **Icons & Indicators (`lib/scss/components/elements/_css-icon.scss`, `_badge.scss`, `_tag.scss`):**
  - CSS-drawn icons using `background-color` vs `border`/`currentColor`.
- **Feedback (`lib/scss/components/feedback/_progress-bar.scss`, `_progress-circle.scss`, `_skeleton.scss`, `_spoke-spinner.scss`):**
  - Progress bar track and fill (`Highlight` / `CanvasText` or `border` distinction).
  - Spoke spinner spokes (currently `background: color.get(...)` on `::after` — invisible if background is stripped).
- **Overlays & Surfaces (`_modal.scss`, `_popover.scss`, `_card.scss`, `_callout.scss`, `_tabs.scss`):**
  - Elevated surfaces relying on `box-shadow` or subtle background tints (ensure a `1px solid transparent` border fallback where separation is needed, and active tab / active nav indicators remain clear).

### Decisions Needed (Q&A Before Editing)
1. **Scope:** Start with the critical interactive/control tier (`form`, `switch`, `button`, `element` focus, `progress-bar`, `css-icon`, `modal`, `popover`, `tabs`) or audit all components in one sweep?
2. **System color conventions:** Prefer `transparent` border tricks + `currentColor` where possible (zero extra media queries), reserving `@media (forced-colors: active)` blocks for cases that genuinely need `Highlight` / `CanvasText` / `forced-color-adjust: none`?

---

## Verification
- Review generated CSS size impact.
- Test interactively in Chrome DevTools Rendering panel (`Emulate CSS media feature prefers-reduced-motion: reduce` and `forced-colors: active`) against the docs site demos.
- Update relevant `.md` docs / `CHANGELOG.md`.
