# SCSS Slider Enhancements & Composition Demos

Enhances `lib/scss/components/collapsible/_slider.scss` with wrapper-tolerant shell ergonomics (for Drupal/CMS compatibility) and composition demos using existing standalone ULU layout components—without coupling inner slide layouts to `.slider`.

---

## Project Context for Agents

- **Key files:**
  - `lib/scss/components/collapsible/_slider.scss`
  - `lib/scss/components/collapsible/_slider.md`
  - `lib/scss/components/collapsible/_slider.demo.html`
  - `lib/js/ui/slider.js` (read for generated control/nav class names and DOM hooks)
- **Architectural principle (`reference/principles/principle-scoping--component-boundaries.md`):**
  - `.slider` is a **content-agnostic cycling shell** (macro container). Do **not** build rigid inner slide layouts tied to `.slider` or direct-child selectors (`> img`, `> figure`), because CMS environments like Drupal routinely inject arbitrary wrapper `<div>`s (views rows, field wrappers, contextual links, `<picture>`).
  - Rich slide layouts should be composed from existing standalone ULU components (`captioned-figure`, `ratio-box`, `basic-hero`, `hero`, `overlay-section`, `pull-quote`, `graphic-text-group`, `data-grid`).
- **SCSS conventions (`README.dev.md`):**
  - No `&` BEM string concatenation (`&__element`, `&--modifier`); always use `#{ $prefix }...`.
  - Modifier-specific `$config` keys start with the modifier name.
  - Respect `prefers-reduced-motion` (see `a11y-motion-and-forced-colors.md`).

---

## 1. Bug Fix to Address First

- **`button-offset-x: null` arithmetic bug in `_slider.scss`:**
  - Line 39 sets `"button-offset-x": null`.
  - Line 170 evaluates `$padding: get("button-width") + get("button-margin") + get("button-offset-x");` unconditionally inside `@mixin styles`, producing invalid CSS (`4.5remnull`) whenever `button-offset-x` is `null`.
  - Fix by defaulting `button-offset-x` safely (e.g., `0` or guarding with `utils.when` / `if()`).
- Also review line 20 SassDoc (`button-margin` docs say `[0.75rem]` while `$config` line 41 has `2rem`; `button-width` docs line 32 say `[1rem]` while `$config` line 42 has `2.5rem`) and missing `padding-bottom` `@prop` doc.

---

## 2. Opt-in `.slider--media` Modifier (Drupal / CMS-Safe Image Carousel)

### Problem
In CMS environments like Drupal, authors often cannot easily add `.image-full-width` or `.ratio-box` directly onto a rendered `<img>` / `<picture>` inside a slide, and mixed-dimension images cause slider height jumps.

### Scope
- Add a lightweight, opt-in `.slider--media` modifier (~8–10 lines of CSS) that targets descendant `img` / `picture` elements inside `#{ $prefix }__slide`:
  - `display: block; width: 100%; height: auto;`
  - Support an optional runtime CSS custom property `--ulu-slider-ratio` (e.g., via `aspect-ratio: var(--ulu-slider-ratio); object-fit: cover;` when set, or a modifier/config option) so uniform-crop image carousels work cleanly even when arbitrary CMS wrapper `<div>`s sit between `.slider__slide` and `<img>`.
- Because it is opt-in and targets `img`/`picture` descendants rather than direct children, it survives Drupal wrappers without affecting non-media sliders.

---

## 3. Control Layout Modifiers (Shell Ergonomics)

### Problem
Previous/next arrow controls are currently always absolutely positioned vertically centered on the left/right edges (`top: 50%; transform: translateY(-50%)`). On mobile viewports or text/card CMS slides, edge-overlaid controls frequently collide with slide content.

### Scope
- Add a **bottom controls** layout modifier (e.g., `.slider--controls-bottom`) that places previous/next controls alongside the pagination dots below the track (or cleanly in a footer bar) instead of overlaid on the left/right edges.
- Verify interaction with `.slider__control-context` and `Slider`'s generated `.Slider__controls` / `.Slider__nav` DOM structure in `lib/js/ui/slider.js` (check whether DOM ordering or flexbox/grid layout handles `[prev] [dots] [next]` cleanly without breaking JS assumptions).
- Check contrast/visibility of overlaid arrow controls over photographic media (e.g., optional button styling or surface config for overlaid controls).

---

## 4. Slide Alignment & Height Hygiene

- Audit and test `.slider--vertical-center` (`_slider.scss` lines 136–140, currently marked `// @daniel test this`). Note: check how `slider.js` sets inline styles on `.slider__track` (`display: flex` vs. fade positioning) so vertical alignment works reliably in both slide and fade modes.
- Evaluate whether `.slider__slide` benefits from an alignment/stretch modifier (e.g., equal-height slides when placing `card`, `callout`, or `hero` components inside slides of varying height).

---

## 5. Composition Recipes in `_slider.demo.html` & `_slider.md`

Update `lib/scss/components/collapsible/_slider.demo.html` and `_slider.md` to showcase practical composed patterns (so users have copy-pasteable starting points without coupling slide internals to `.slider`):
1. **Media Carousel** (`.slider.slider--media`, including an example with `--ulu-slider-ratio` for mixed-size images)
2. **Captioned Image Carousel** (`slider` + `captioned-figure`)
3. **Hero / Banner Carousel** (`slider` + `basic-hero` or `overlay-section`)
4. **Quote / Testimonial Carousel** (`slider` + `pull-quote`, already present — verify controls placement, e.g. with `--controls-bottom` or `--slide-control-margins`)
5. Brief guidance in `_slider.md` explaining the composition model and why inner layouts are intentionally decoupled for CMS wrapper resilience.

---

## Decisions Needed (Q&A Before Editing)
1. For `.slider--media` aspect ratio: should `--ulu-slider-ratio` default to unset (natural image height unless user sets `--ulu-slider-ratio: 16 / 9`) or have a default ratio with opt-out?
2. For `.slider--controls-bottom`: should controls sit flanking the dots (`[prev] [dots] [next]`) or grouped on one side? Verify how `slider.js` appends `.Slider__controls` and `.Slider__nav` into the DOM.
3. Confirm whether `slider.js` needs any minor CSS hook updates (e.g., wrapper class around controls+nav) or if pure CSS handles `.slider--controls-bottom`.

---

## Verification
- Visual verification on the docs site across fade mode, horizontal slide mode, mobile widths, and dark/light themes.
- Verify compiled CSS has no invalid `null` math values (e.g., from `button-offset-x`).
- Update `CHANGELOG.md`.
