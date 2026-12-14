# Plan: `drilldown` Module (JS + SCSS) & Dialog Open/Close Events

This document outlines the architecture, API, accessibility requirements, styling, testing, and documentation plan for developing a new reusable **`drilldown`** module in `@ulu/frontend`, along with uniform open/close events on `dialog` (and `modal-builder`).

The primary motivating use case is a contextual stacking mobile navigation drawer for the docs site (opening directly to the current section's sidebar menu with a back button to the main menu), but the module itself should be **general-purpose, N-level capable, and styling-agnostic** regarding panel contents so existing components like `menu-stack` can be dropped directly inside panels.

---

## Codebase Conventions to Follow

- **JS Style:** Semicolons, double quotes, spaces inside template literal interpolation braces (e.g., `` `${ value }` ``), and capitalized JSDoc types (`String`, `Number`, `Boolean`, `Object`, `HTMLElement`, `Node`).
- **JS Module Structure:** Follow existing `lib/js/ui/` patterns (e.g., `flipcard.js`, `dialog.js`, `switch.js`):
  - `ComponentInitializer` from `../core/component.js`
  - `Logger` from `../core/logger.js`
  - `createUluEvent` / `getUluEventName` from `../core/events.js`
  - Re-export from `lib/js/ui/index.js` using camelCase module prefix (`drilldown*`), keeping exports alphabetized.
- **SCSS Module Structure:** Follow existing `lib/scss/components/` patterns (e.g., `lib/scss/components/navigation/_menu-stack.scss`):
  - SassDoc header and `@prop` docs for `$config`
  - `set()`, `get()`, and `styles()` mixin
  - Register in `lib/scss/components/navigation/_index.scss` and `lib/scss/components/_index.scss` (`$all-includes` + `styles()` output).
- **Tests & Docs:**
  - Vitest unit tests in `lib/js/ui/drilldown.test.js` (and `dialog.test.js` if not already present or updated).
  - Companion docs in `lib/js/ui/drilldown.md`, `lib/scss/components/navigation/_drilldown.md`, and demo in `lib/scss/components/navigation/_drilldown.demo.html`.
  - Note: Do not run dev server or test commands automatically unless requested—ask the user to run tests and provide output.

---

## Part 1: Uniform `ulu:dialog:open` & `ulu:dialog:close` Events

Before (or alongside) building `drilldown`, add standardized open/close lifecycle events to the dialog system so `drilldown` (and any other component inside a modal/dialog) can cleanly react to modals opening and closing.

### Where to Implement: `lib/js/ui/dialog.js`

Because `modal-builder` transforms `[data-ulu-modal-builder]` elements into `<dialog class="modal" data-ulu-dialog>` elements that are managed by `dialog.js`, dispatching the events in `dialog.js` ensures **both** standalone `<dialog data-ulu-dialog>` elements and `modal-builder` modals emit them uniformly without duplicate observers.

### Implementation Details

1. **Event Names (using `createUluEvent` from `lib/js/core/events.js`):**
   - `ulu:dialog:open` (`createUluEvent("dialog:open", { dialog })`)
   - `ulu:dialog:close` (`createUluEvent("dialog:close", { dialog })`)
   - Both should bubble (`bubbles: true`, which is the default in `createUluEvent`) and be dispatched directly on the `<dialog>` element so listeners can attach either to the dialog itself or via delegation on `document` / ancestor containers.
2. **Reuse `observeDialogToggle` in `setupDialog()`:**
   - Currently in `lib/js/ui/dialog.js`, `observeDialogToggle(dialog, ...)` is only initialized inside `if (!options.nonModal && options.preventScroll)`.
   - Hoist `observeDialogToggle(dialog, (isOpen) => { ... })` so it runs unconditionally for every `setupDialog()` instance:
     - When `isOpen` is `true`:
       - Handle `preventScroll` (if `!options.nonModal && options.preventScroll`).
       - Dispatch `dialog.dispatchEvent(createUluEvent("dialog:open", { dialog }))`.
     - When `isOpen` is `false`:
       - Restore scroll if `restoreScroll` is set.
       - Pause videos if `options.pauseVideos` is true (this also fixes cases where `<dialog>` is closed via Escape key rather than click!).
       - Dispatch `dialog.dispatchEvent(createUluEvent("dialog:close", { dialog }))`.
   - Ensure `destroy()` still cleans up `observerResult.destroy()` and removes event listeners as needed.
3. **Documentation Updates:**
   - Update `lib/js/ui/dialog.md` to document the `ulu:dialog:open` and `ulu:dialog:close` events (target, bubbling behavior, `event.detail.dialog`, and example usage).
   - Update `lib/js/ui/modal-builder.md` to note that built modals emit `ulu:dialog:open` and `ulu:dialog:close` via `dialog`, with a brief example (e.g., resetting nested UI state on close).

---

## Part 2: `drilldown` JS Module (`lib/js/ui/drilldown.js`)

### Core Concept

A **drilldown** is a container holding two or more named **panels** arranged as a navigable stack. Only one panel is active (visible and interactive) at a time. Users can push deeper into a child panel, pop back to the previous panel, jump to a specific panel, or reset to the initial panel.

### Declarative HTML Contract

```html
<div
  class="drilldown"
  data-ulu-drilldown='{ "initial": "javascript", "resetOnDialogClose": true }'
>
  <!-- Root / Main Panel -->
  <div class="drilldown__panel" data-ulu-drilldown-panel="main">
    <nav class="menu-stack" aria-label="Main Navigation">
      <ul class="menu-stack__list">
        <li class="menu-stack__item">
          <a class="menu-stack__link" href="/guide/">Guides</a>
        </li>
        <li class="menu-stack__item">
          <!-- Trigger to push into "javascript" panel -->
          <button
            type="button"
            class="menu-stack__link"
            data-ulu-drilldown-target="javascript"
          >
            <span class="menu-stack__link-text">JavaScript</span>
            <span class="fas fa-chevron-right" aria-hidden="true"></span>
          </button>
        </li>
      </ul>
    </nav>
  </div>

  <!-- Child / Contextual Panel -->
  <div
    class="drilldown__panel"
    data-ulu-drilldown-panel="javascript"
    data-ulu-drilldown-parent="main"
  >
    <div class="drilldown__header">
      <button
        type="button"
        class="drilldown__back"
        data-ulu-drilldown-back
      >
        <span class="fas fa-chevron-left" aria-hidden="true"></span>
        <span>Back to Main Menu</span>
      </button>
    </div>
    <nav class="menu-stack" aria-label="JavaScript Section">
      <!-- Standard menu-stack markup -->
    </nav>
  </div>
</div>
```

### Data Attributes

Using `ComponentInitializer({ type: "drilldown", baseAttribute: "data-ulu-drilldown" })`:

- `data-ulu-drilldown` — Marks the root container; accepts optional JSON config.
- `data-ulu-drilldown-panel="<id>"` — Marks a panel and assigns its unique key within this drilldown instance.
- `data-ulu-drilldown-parent="<parentId>"` — Optional. Declares the logical parent panel ID. Used to **pre-seed the navigation stack** when `initial` starts on a nested panel (e.g., if `initial: "javascript"` and `javascript` has `data-ulu-drilldown-parent="main"`, the initial stack becomes `["main", "javascript"]` so clicking `data-ulu-drilldown-back` knows to pop back to `"main"`). Walks ancestors recursively for N-level trees (with cycle protection).
- `data-ulu-drilldown-target="<id>"` — On a button/element inside a panel: pushes the target panel onto the stack.
- `data-ulu-drilldown-back` (or `data-ulu-drilldown-back="<id>"`) — Pops the current panel off the stack (or navigates back to a specific `<id>` if provided).
- `data-ulu-drilldown-focus` — Optional attribute on an element inside a panel to designate the preferred focus target when entering that panel.

### Configuration Defaults (`defaults`)

```js
export const defaults = {
  /**
   * Panel ID to start on. If null, defaults to the first panel in DOM order.
   * @type {String|null}
   */
  initial: null,
  /**
   * Automatically reset to the initial panel when an ancestor `<dialog>` emits `ulu:dialog:close`.
   * @type {Boolean}
   */
  resetOnDialogClose: true,
  /**
   * Manage focus when transitioning between panels.
   * @type {Boolean}
   */
  manageFocus: true,
  /**
   * Transition direction/animation class handling.
   * When true, sets direction state attributes/classes for CSS transitions.
   * @type {Boolean}
   */
  animate: true,
  /**
   * CSS class prefix / state classes
   * @type {Object}
   */
  classes: {
    active: "is-active",
    exiting: "is-exiting",
    forward: "is-forward",
    backward: "is-backward",
  },
};
```

*(Also expose `setDefaults(options)` following `dialog.js` / `proxy-click.js` conventions.)*

### Class API (`Drilldown`)

- **Static / Module Exports:**
  - `initializer` (`ComponentInitializer`)
  - `defaults`, `setDefaults(options)`
  - `init()` — initializes all `[data-ulu-drilldown]` containers (subscribes to `pageModified` core event).
  - `instances` (`WeakMap` or `Array`, matching `popover.js` / `tabs.js` / `flipcard.js` — `WeakMap` keyed by container element is ideal for looking up an instance programmatically from a DOM node, e.g., `drilldownInstances.get(el)`).
  - `Drilldown` class.
- **Instance Properties & Methods:**
  - `container` — Root `HTMLElement`
  - `panels` — `Map<String, HTMLElement>` mapping panel ID → panel element
  - `stack` — `Array<String>` representing the active navigation history (e.g., `["main", "javascript"]`)
  - `activeId` (getter) — Current top of `stack`
  - `activePanel` (getter) — Current active `HTMLElement`
  - `push(panelId, options)` — Navigates forward to `panelId`, pushes onto `stack`, records the trigger element (if triggered by user interaction) for focus restoration when popping back.
  - `back(options)` — Pops the top panel from `stack` and returns to the previous panel. No-op if stack length is 1.
  - `goTo(panelId, options)` — Jumps directly to `panelId`, rebuilding the stack via `data-ulu-drilldown-parent` chains (or `[panelId]` if root).
  - `reset(options)` — Resets back to the initial panel/stack (default `{ animate: false, focus: false }` when triggered by dialog close so it resets silently without stealing focus).
  - `destroy()` — Removes event listeners (click delegation, `ulu:dialog:close` listener, transitionend listeners), clears `inert` / state attributes, and removes from `instances`.

### Events Emitted by `Drilldown`

Dispatched on `this.container` using `createUluEvent`:
- `ulu:drilldown:change` — Fired whenever the active panel changes.
  - `detail`: `{ instance, previousId, currentId, previousPanel, currentPanel, direction, stack }` (`direction`: `"forward" | "backward" | "reset" | "none"`).

### Accessibility Requirements (Critical)

1. **`inert` on all inactive panels:**
   - Every panel except the active panel MUST have `panel.inert = true` (and `aria-hidden="true"` as a belt-and-suspenders fallback, or `inert` alone since modern browsers support it natively—setting both `panel.inert = true` and `panel.setAttribute("aria-hidden", "true")` ensures JSDOM tests and older assistive tech behave predictably).
   - The active panel has `panel.inert = false` and `panel.removeAttribute("aria-hidden")`.
   - When transitioning out, apply `inert = true` to the outgoing panel **immediately** (before the CSS transition ends) so users cannot Tab into a sliding-out panel.
2. **Focus Management (`manageFocus: true`):**
   - **On `push()` (going forward):**
     - Save the trigger element that initiated the push (e.g., `document.activeElement` if inside the outgoing panel) associated with that stack entry.
     - Move focus into the incoming panel in priority order:
       1. First element matching `[data-ulu-drilldown-focus]` inside the incoming panel
       2. First `[data-ulu-drilldown-back]` button inside the incoming panel
       3. First focusable element (`a[href], button:not([disabled]), input:not([disabled]), [tabindex]:not([tabindex="-1"])`)
       4. The incoming panel itself (temporarily or permanently setting `tabindex="-1"`).
   - **On `back()` (going backward):**
     - Restore focus in priority order:
       1. The saved trigger element that pushed the popped panel (if it exists and is inside the now-active panel)
       2. A `[data-ulu-drilldown-target="<poppedId>"]` element inside the now-active panel (covers the contextual-start case where the user started on `"javascript"` and clicked Back to `"main"`, so focus lands cleanly on the `"JavaScript"` trigger in `"main"`!)
       3. Fallback to the same priority order as `push()`.
   - **On `reset()` from `ulu:dialog:close`:**
     - Do **not** move focus (the dialog is closing and native `<dialog>` restores focus to the page's menu toggle button).
3. **Keyboard & Semantics:**
   - All triggers should be `<button type="button">` (not `<a>` or `<div>`).
   - Do not apply `role="tablist"` / `role="tab"` / `role="tabpanel"` — drilldown panels are navigation views, not tabs. Each panel should contain its own semantic `<nav aria-label="...">` or `<section aria-labelledby="...">`.
   - Optional: Support `Escape`? **No** — inside a `<dialog>`, `Escape` closes the modal. Do not hijack `Escape`.
4. **Reduced Motion:**
   - Check `window.matchMedia("(prefers-reduced-motion: reduce)").matches` (guarded for SSR/JSDOM) or rely on CSS setting `transition-duration: 0s` under `@media (prefers-reduced-motion: reduce)`.
   - Ensure transition cleanup (`is-exiting` class removal) does not hang when `transition-duration` is `0s` or in JSDOM (use a fallback timeout or check computed `transitionDuration` before waiting on `transitionend`).

### Modal / Dialog Integration

- During `Drilldown` initialization, if `this.options.resetOnDialogClose` is `true`:
  - Check `const dialog = this.container.closest("dialog");`
  - If found, listen for `getUluEventName("dialog:close")` (`ulu:dialog:close`) on that `dialog` and call `this.reset({ animate: false, focus: false })`.
  - Clean up this listener in `destroy()`.
- **Initialization Order Note:** Because `modal-builder` moves the original `<div data-ulu-modal-builder>` children into a newly created `<dialog>`, `modalBuilderInit()` should run before `drilldownInit()` (just like `modalBuilderInit()` runs before `dialogInit()`). Document this clearly in `drilldown.md`.

---

## Part 3: `drilldown` SCSS Module (`lib/scss/components/navigation/_drilldown.scss`)

### Design Philosophy

- **Layout & transitions only** — do not style links, lists, or menu items inside `.drilldown__panel`. Consumers compose `.menu-stack`, `.button`, headings, or arbitrary content inside panels.
- **Smooth height / scroll behavior:**
  - Inside a modal drawer (`modal__body`), the drilldown should scroll cleanly without clipping or awkward horizontal scrollbars.
  - Use a CSS Grid single-cell stack (`display: grid; overflow: hidden;` with panels placed in `grid-area: 1 / 1`) OR relative/absolute positioning:
    - **Recommended: CSS Grid (`grid-area: 1 / 1`)** for active + exiting panels, while completely inactive (neither `.is-active` nor `.is-exiting`) panels use `display: none` (or `visibility: hidden; height: 0; overflow: hidden;`).
    - Why Grid + `display: none` on idle panels works best:
      - The container naturally sizes to the active panel's height (no collapsed `0px` height like pure `position: absolute`, and no giant height inflated by long hidden sibling panels).
      - During a transition, only the active panel and the exiting panel occupy `grid-area: 1 / 1`, sliding smoothly past each other (`translateX(100%)` ↔ `translateX(0)` ↔ `translateX(-100%)`) with `overflow: hidden` on `.drilldown`.
      - Once `transitionend` finishes and `.is-exiting` is removed, the outgoing panel drops out of layout (`display: none`) and scroll height matches the new active panel cleanly.

### Proposed SCSS Config (`$config`)

```scss
$config: (
  "transition-duration": 250ms,
  "transition-timing": ease,
  "header-margin-bottom": 0.5rem,
  "header-padding-bottom": 0.5rem,
  "header-border-bottom": 1px solid,
  "header-border-color": "rule",
  "back-gap": 0.5em,
);
```

### Key Classes & States

- `.drilldown` — Root container (`display: grid; overflow: hidden; position: relative;`).
- `.drilldown__panel` — Panel element (`grid-area: 1 / 1; min-width: 0;`). Hidden when not `.is-active` and not `.is-exiting`.
  - `.drilldown__panel.is-active` — Visible, `transform: translateX(0); opacity: 1;`.
  - `.drilldown__panel.is-exiting` — Temporarily visible during transition out, `pointer-events: none;`.
  - Direction modifiers on `.drilldown` (e.g., `.is-forward` / `.is-backward` or `data-ulu-drilldown-direction="forward|backward"`) control whether incoming slides from `+100%` (right) or `-100%` (left), and outgoing slides to `-100%` or `+100%`.
- `.drilldown__header` — Optional header bar at the top of child panels (e.g., holds the back button and optional section title).
- `.drilldown__back` — Optional lightweight styling hook for the back button (flex layout, alignment, gap), designed to work with `.button` or `.menu-stack__link` or standalone.
- `@media (prefers-reduced-motion: reduce)` — Sets transition duration to `0s` / disables slide transforms.

### Registration Checklist for SCSS

1. Create `lib/scss/components/navigation/_drilldown.scss`.
2. Create `lib/scss/components/navigation/_drilldown.md` (with `relatedJs: [drilldown]` frontmatter if used by docs).
3. Create `lib/scss/components/navigation/_drilldown.demo.html`.
4. Add `@forward "drilldown" as drilldown-*;` and `@use "drilldown";` to `lib/scss/components/navigation/_index.scss`.
5. Add `"drilldown"` to `$all-includes` and the `styles()` output mixin in `lib/scss/components/_index.scss`.

---

## Part 4: Testing Plan

### `lib/js/ui/drilldown.test.js` (Vitest + JSDOM)

Cover the following cases:
1. **Initialization:**
   - Defaults to first panel when `initial` is omitted.
   - Starts on specified `initial` panel when provided.
   - Pre-seeds `stack` from `data-ulu-drilldown-parent` chain (2-level and 3-level deep, plus cycle safety).
   - Marks inactive panels with `inert = true` and `aria-hidden="true"`, active panel with `inert = false` and no `aria-hidden`.
2. **Navigation (`push`, `back`, `goTo`, `reset`):**
   - Clicking `[data-ulu-drilldown-target]` pushes target panel and updates active/inert states.
   - Clicking `[data-ulu-drilldown-back]` pops back to previous panel; no-op on root panel.
   - Clicking `[data-ulu-drilldown-back="specific-id"]` navigates back to that specific panel.
   - `reset()` restores the initial panel and initial stack.
3. **Focus Management:**
   - `push()` moves focus to `[data-ulu-drilldown-focus]` → `[data-ulu-drilldown-back]` → first focusable → panel.
   - `back()` restores focus to the trigger that opened the panel (or matching `[data-ulu-drilldown-target]` when starting contextually).
   - `reset({ focus: false })` does not steal focus.
4. **Events:**
   - Emits `ulu:drilldown:change` with expected `detail` (`previousId`, `currentId`, `direction`, `stack`).
5. **Dialog Integration:**
   - When inside a `<dialog>` and `resetOnDialogClose: true`, dispatching `ulu:dialog:close` on the `<dialog>` resets the drilldown silently (`focus: false`).
   - When `resetOnDialogClose: false`, `ulu:dialog:close` does not reset it.
6. **Cleanup:**
   - `destroy()` removes listeners and clears instance reference.

### `dialog.js` Event Tests

Add tests (in `lib/js/ui/dialog.test.js`) verifying:
- Opening a `<dialog data-ulu-dialog>` dispatches `ulu:dialog:open` with `event.detail.dialog === dialog` and `bubbles: true`.
- Closing a `<dialog data-ulu-dialog>` dispatches `ulu:dialog:close` with `event.detail.dialog === dialog` and `bubbles: true`.
- Works for both modal (`showModal()`) and non-modal (`show()`) dialogs.

---

## Part 5: Exports & Documentation Checklist

- `lib/js/ui/index.js`:
  ```js
  export {
    defaults as drilldownDefaults,
    Drilldown,
    init as drilldownInit,
    initializer as drilldownInitializer,
    instances as drilldownInstances,
    setDefaults as drilldownSetDefaults,
  } from "./drilldown.js";
  ```
- `lib/js/ui/drilldown.md`:
  - Frontmatter with `intro` and `relatedScss: [drilldown, menu-stack]`.
  - Usage examples (basic N-level, contextual initial panel with `data-ulu-drilldown-parent`, inside `modal-builder` with initialization order `modalBuilderInit()` → `dialogInit()` → `drilldownInit()`).
  - Events (`ulu:drilldown:change`), data attributes, and programmatic API.
- `lib/js/ui/dialog.md` & `lib/js/ui/modal-builder.md`:
  - Document `ulu:dialog:open` and `ulu:dialog:close`.

---

## Follow-Up (Separate Task After Module Is Built)

Once the `drilldown` JS + SCSS module is implemented and verified, integrate it into the docs site mobile navigation (`site/src/templates/partials/mobile-nav.njk`):
- Render a `main` panel (Main Navigation + Project Links) and, when `sidebarMenu` is present, a contextual `section` panel (`data-ulu-drilldown-parent="main"`).
- Set `initial: "section"` when `sidebarMenu` is present, otherwise `initial: "main"`.
- On the active section item in `main`, provide a drilldown trigger (`data-ulu-drilldown-target="section"`) so users who backed out to `main` can return to the current section menu.
- Rely on `resetOnDialogClose: true` so closing and reopening the mobile drawer always returns to the contextual section view.

