# Keyboard & Focus Primitives + Action Menu Behavior

Introduces reusable focus/keyboard-navigation utilities in `lib/js/utils/` and uses them to bridge the gap between `popover.js` and `menu-stack` SCSS for accessible dropdown/action menus.

> **Why grouped together (Dependency Chain):**
> Keyboard-navigable action menus (`ArrowUp`/`ArrowDown`/`Home`/`End`/typeahead/focus-return) depend on shared **focus & roving-tabindex utilities**. Building the primitives first avoids duplicating DOM focusable-element querying and arrow-key logic across menus, tabs, drilldowns, and non-dialog panels.

---

## Project Context for Agents

- **Existing related modules:**
  - `lib/js/ui/collapsible.js` — base open/close/Escape/click-outside class (`ComponentInstance`)
  - `lib/js/ui/popover.js` — extends `Collapsible` + Floating UI positioning (`data-ulu-popover-trigger` / `data-ulu-popover-content`)
  - `lib/js/ui/tab-manager.js` — implements its own arrow-key tab navigation
  - `lib/js/ui/drilldown.js` — implements its own focus management during panel transitions
  - `lib/scss/components/navigation/_menu-stack.scss` — vertical/multi-column menu styling (recently updated in `0.8.0` with split items, actions, and `menu-link` tokens)
  - `lib/js/utils/dom.js`, `lib/js/utils/index.js`
- **Related TODOs (Read Before Starting):**
  - `reference/current-todos/js-popover-api.md` — planned HTML Popover API support for `popover.js`. Any menu behavior built on top of `popover.js` must stay compatible with both Floating UI and native Popover API modes.
  - `reference/current-todos/js-bugs-and-fixes.md` — check status of `popover.js` / `collapsible.js` bugfixes.

---

## 1. Shared Focus & Roving-Focus Utilities (`lib/js/utils/focus.js`)

### Problem
Native `<dialog>` handles modal focus trapping well, so ULU rightly delegates modal trapping to the browser. However, non-dialog overlays, menus, toolbars, and custom widgets still need reliable focus helpers, and individual UI modules currently roll ad-hoc focus queries inline.

### Proposed Primitives
1. **`getFocusableElements(container, options)`**:
   - Returns visible, non-disabled, non-inert focusable elements in DOM order (accounting for `hidden`, `display: none`, `visibility: hidden`, `[inert]`, `tabindex="-1"`, `disabled`).
2. **`trapFocus(container, options)`** (returns a cleanup function or integrates with `AbortSignal`):
   - Lightweight Tab / Shift+Tab cycling for non-`<dialog>` panels or legacy drawer fallbacks.
   - Optional initial focus target and focus restoration on release.
3. **`createRovingFocus(container, options)`** (or `RovingFocus` helper):
   - Reusable arrow-key navigation controller for horizontal, vertical, or both orientations (`ArrowUp`/`ArrowDown`/`ArrowLeft`/`ArrowRight`, `Home`/`End`, optional looping, optional RTL awareness, optional single-character typeahead).
   - Supports either **roving `tabindex`** (for `role="tablist"`, `role="toolbar"`, `role="radiogroup"`) or **focus-on-arrow** (for `role="menu"` / `role="menuitem"`).
   - Accepts an `AbortSignal` (pairs cleanly with `ComponentInstance.signal`).

### Decisions Needed (Q&A)
1. Should existing modules (`TabManager`, `Drilldown`) be refactored to use these utilities immediately, or keep this scoped to new utilities + action menus first and adopt in existing modules incrementally?
2. Export all helpers from `lib/js/utils/index.js` as part of the public `@ulu/frontend` API (useful for consumers and `@ulu/frontend-vue`)?

---

## 2. Keyboard-Navigable Action / Dropdown Menu Behavior

### Problem
ULU has `popover.js` (disclosure open/close + positioning) and `_menu-stack.scss` (menu appearance), which works well for **navigation disclosure menus** (links inside a popover). However, there is no built-in JS behavior for **ARIA action menus** (`role="menu"` / `role="menuitem"`, or split action buttons) where users expect:
- Opening via `Enter`, `Space`, `ArrowDown` (focus first item), or `ArrowUp` (focus last item) on the trigger.
- Navigating items via `ArrowUp` / `ArrowDown` / `Home` / `End` and letter typeahead.
- Closing on `Escape`, `Tab`, item activation (configurable), or outside click, with guaranteed focus return to the trigger.
- Proper `aria-haspopup="menu"`, `aria-expanded`, `aria-controls`, and optional `role="menu"` / `role="menuitem"` wiring (while clearly documenting when to use a **disclosure nav** vs. an **ARIA application menu** per WAI-ARIA APG).

### Decisions Needed (Q&A)
1. **Architecture:**
   - Option A: Add an opt-in mode/plugin to `popover.js` (e.g., `data-ulu-popover-trigger='{"menu": true}'` or `keyboardNavigation: true`), OR
   - Option B: Create a dedicated thin `lib/js/ui/menu.js` / `ActionMenu` class extending `Popover` (or composing `Popover` + `createRovingFocus`)?
2. **Submenus:** Keep v1 focused on single-level action menus (since `drilldown` already covers deep mobile/nested nav), or consider nested flyout submenus?
3. **Popover API alignment:** Ensure the chosen design works cleanly once `js-popover-api.md` adds `usePopoverApi` to `Popover`.

---

## Verification
- Unit tests (`vitest` + `happy-dom`) for `getFocusableElements`, `trapFocus`, `createRovingFocus`, and menu keyboard interactions (Arrow keys, Home/End, Escape, Tab, typeahead, disabled items, focus return, `destroy()`).
- Colocated `.md` (explicitly clarifying disclosure nav vs. ARIA menu accessibility guidance) + `.demo.html` showing `popover` + `menu-stack` action menu.
- Update `lib/js/utils/index.js`, `lib/js/ui/index.js`, and `CHANGELOG.md`.
