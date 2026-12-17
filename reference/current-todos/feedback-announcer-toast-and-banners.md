# Feedback & Transient UI: Live-Region Announcer, Toast (from Vue), Dismissible Banners, & Copy-to-Clipboard

Builds out ULU's transient feedback layer — both the accessible core primitive (`aria-live` announcer) and the high-frequency user feedback patterns that depend on it.

> **Why grouped together (Dependency Chain):**
> 1. The **Live-Region Announcer** is the shared accessibility foundation used by **Toast**, **Copy-to-Clipboard**, and existing interactive modules (`switch`, `theme-toggle`, `slider`, etc.).
> 2. **Toast** is being migrated here from the companion Vue library (`@ulu/frontend-vue`) — **the user already has the SCSS styles to bring over**, while the vanilla JS controller needs to be designed and built from scratch in `@ulu/frontend` so both traditional/CMS sites and `@ulu/frontend-vue` can share it.
> 3. **Dismissible Banners** (on top of `callout`) and **Copy-to-Clipboard** belong to the same lightweight transient feedback domain.

---

## Project Context for Agents

- **Existing feedback & editorial modules:**
  - SCSS feedback: `lib/scss/components/feedback/` (`_placeholder-block.scss`, `_progress-bar.scss`, `_progress-circle.scss`, `_skeleton.scss`, `_spoke-spinner.scss`, `_index.scss`)
  - SCSS editorial: `lib/scss/components/editorial/_callout.scss`
  - JS core: `lib/js/core/component.js` (`ComponentInstance`, `ComponentInitializer`), `lib/js/core/events.js`, `lib/js/core/settings.js`, `lib/js/core/logger.js`
  - JS exports barrel: `lib/js/ui/index.js`, `lib/js/utils/index.js`, `lib/js/core/index.js`
- **Design principles (`reference/principles/overall-system-design.md`, `README.dev.md`):**
  - JS must be **styling-agnostic** (`data-ulu-*` attributes or configurable classes/templates, never hardcoded visual assumptions that break custom styling).
  - Use `ComponentInstance` for managed lifecycle (`on()`, `addCleanup()`, `emit()`, `destroy()`, `Logger`).
  - Use `settings.js` (e.g., `iconClassClose`) for shared icons/defaults so companion libraries (`@ulu/frontend-vue`) stay in sync.
  - Every new SCSS component and JS module needs colocated `.md`, `.demo.html`, `@since` annotations, barrel exports, and unit tests.
  - Respect `prefers-reduced-motion` (see `a11y-motion-and-forced-colors.md`).

---

## 1. Core / Utility: Screen-Reader Live-Region Announcer (Build First)

### Problem
Only `lib/js/ui/slider.js` (line 447) currently sets `aria-live="polite"`. There is no shared utility for announcing dynamic status updates to assistive technologies.

### Requirements
- Tiny, SSR-safe, zero-dependency singleton utility (in `lib/js/utils/announcer.js` or `lib/js/core/`).
- Lazily creates visually hidden `aria-live="polite"` and `aria-live="assertive"` (`role="status"` / `role="alert"`) regions on first use (never mutates DOM on import — preserves tree-shaking & SSR safety).
- API sketch: `announce(message, { politeness = "polite", clearAfter = 1000 })` (handles the classic screen-reader quirk of clearing & re-inserting text via a short timeout/rAF so repeated identical messages still announce).
- Clean teardown helper for tests (`destroyAnnouncer()` or similar).

### Decisions Needed (Q&A)
1. Should `announcer` live in `lib/js/utils/` or `lib/js/core/`?
2. Should it use ULU's visually-hidden class (configurable via `settings` or inline fallback styles so it works even without ULU CSS loaded)?

---

## 2. Toast Component (SCSS Migration from Vue + New Vanilla JS Module)

### Important User Note
> **The user already has Toast SCSS styles in the companion Vue library (`@ulu/frontend-vue`) and plans to move them into `@ulu/frontend` and remove them from the Vue library.**
> Ask the user to provide/point to the existing Vue toast SCSS (and Vue component API/markup reference if helpful) before designing the final markup contract and JS API!

### Requirements
- **SCSS (`lib/scss/components/feedback/_toast.scss`):**
  - Port & adapt the user's existing Vue toast SCSS to `@ulu/frontend` conventions (`$config`, `set()`, `get()`, `styles()`, `selector.class("toast")`, no `&` BEM interpolation, `color.get()`, theme-aware tokens, `prefers-reduced-motion`, `forced-colors`).
  - Register in `lib/scss/components/feedback/_index.scss` and `lib/scss/components/_index.scss`.
  - Add colocated `_toast.md` and `_toast.demo.html`.
- **Vanilla JS (`lib/js/ui/toast.js`):**
  - Needs to be designed and built from scratch to pair cleanly with the SCSS **and** be ergonomic for traditional/CMS sites (imperative API + optional declarative trigger) while remaining styling-agnostic.
  - Extend `ComponentInstance` (`ulu:toast:show`, `ulu:toast:dismiss`, `ulu:toast:clear` events, `Logger`, idempotent `destroy()`).
  - Core capabilities to discuss & scope:
    - Queue/stack management, max visible count, placement/container regions (e.g., top-right, bottom-right, bottom-center).
    - Auto-dismiss timer with **pause on hover and focus-within** (WCAG 2.2.1 Timing Adjustable).
    - Manual dismiss button (using `getSetting("iconClassClose")`) + optional Escape key handling.
    - Variants/politeness mapping (`info`/`success` -> polite `role="status"`, `warning`/`danger` -> assertive `role="alert"` or announcer integration).
    - Optional action button (e.g., "Undo") and custom HTML/node content support.
    - Programmatic API (e.g., `ToastManager` class + convenience singleton or instance methods `show()`, `dismiss()`, `clear()`).
    - Optional popover/top-layer consideration (so toasts remain visible even when a native `<dialog>` modal is open — verify with user!).

### Decisions Needed (Q&A)
1. **Input from user:** Provide the existing Vue toast SCSS and markup structure from `@ulu/frontend-vue`.
2. **Vue companion compatibility:** Will `@ulu/frontend-vue` consume only the SCSS from `@ulu/frontend`, or also use the new JS `ToastManager` class underneath?
3. **Top-layer behavior:** Should the toast container optionally use `popover="manual"` (when supported) so toasts appear above open `<dialog>` modals?
4. **Declarative triggers:** Do we want a `data-ulu-toast-*` declarative initializer in addition to the programmatic `ToastManager` API?

---

## 3. Dismissible Banners / Callouts

### Problem
`lib/scss/components/editorial/_callout.scss` handles static callouts/alerts, but CMS sites frequently need dismissible alerts and site-wide announcement banners (often with `sessionStorage` or `localStorage` persistence so dismissed banners don't reappear on every page load).

### Scope to Discuss
- Could be a lightweight, styling-agnostic JS module (e.g., `lib/js/ui/dismissible.js` with `data-ulu-dismissible` / `data-ulu-dismissible-trigger`) that works on `callout` or any custom banner markup.
- Optional persistence key (`data-ulu-dismissible='{"storageKey": "promo-2026", "storage": "local"}'`) with SSR & storage-quota `try/catch` safety.
- Dispatches `ulu:dismissible:dismiss` (cancelable) and optionally announces dismissal or manages focus to a sensible next target when dismissed.
- Check if `callout` SCSS needs a small close-button layout helper/modifier or if `pack` handles it cleanly.

---

## 4. Copy-to-Clipboard Trigger (`data-ulu-copy` / Utility)

### Problem
Common on documentation sites, CMS code/snippet blocks, share links, and reference IDs. Notably, `reference/current-todos/js-architecture-and-enhancements.md` already cites copy-button tooltip feedback as a concrete real-world use case for `tooltip.js`.

### Scope to Discuss
- Small declarative + programmatic module (`lib/js/ui/copy.js` or utility):
  - Copy text from an attribute value (`data-ulu-copy="text"`) or target element (`data-ulu-copy-target="#selector"`).
  - Temporary state class / attribute (`is-copied`, configurable reset duration) + `ulu:copy:success` / `ulu:copy:error` events.
  - Integrates with the **Live-Region Announcer** (and/or optional Toast / Tooltip content update) for accessible "Copied to clipboard" confirmation.
- Note dependency/synergy with `tooltip.js`'s `updateContent()` task in `reference/current-todos/js-architecture-and-enhancements.md`.

---

## Verification
- Unit tests (`vitest` + `happy-dom`) for `announcer`, `toast`, `dismissible`, and `copy` (including SSR safety, timers/pause-on-hover, `destroy()` cleanup, and ARIA attributes).
- Colocated `.md` + `.demo.html` files and barrel exports in `lib/js/ui/index.js` / `lib/js/utils/index.js`.
- Update `CHANGELOG.md`.
