# JS Bugs & Fixes

Concrete bugs, SSR gaps, and cleanup fixes located in `lib/js/`.

## Tasks

- **Fix `theme-toggle.js` logic & SSR safety** (`reference/todos/js.todo`)
  - File: `lib/js/ui/theme-toggle.js`
  - Issues:
    - Line 131: `Object.assign({}, defaults, userOptions)` merges `defaults` instead of `currentDefaults`, making `setDefaults()` (line 107) a no-op.
    - Line 198: `cleanupRemotes()` queries `queryRemotesInitial(group)` (uninitialized remotes) instead of `queryRemotes(group)`, so `destroy()` never cleans up initialized remote listeners.
    - Lines 201, 210: passes extraneous `""` to `removeAttribute(attrInit, "")`.
    - Lines 293, 308, 330: accesses `localStorage` and `window.matchMedia` without `isBrowser()` / try-catch guards.

- **Fix `breakpoints.js` SSR crash & duplicate key** (`reference/todos/project.todo`)
  - File: `lib/js/ui/breakpoints.js`
  - Issues:
    - Lines 68, 95, 101: constructor calls `this.update()`, which calls `window.getComputedStyle` / `getComputedStyle(this.element)` without `isBrowser()` or `this.element` guards (throws in Node/SSR).
    - Lines 37–38: duplicate `customProperty` key in `BreakpointManager.defaults`.

- **Fix `overflow-scroller` / `overflow-scroller-pager` edge cases** (`reference/todos/js.todo`)
  - Files:
    - `lib/js/ui/overflow-scroller.js` (lines 28, 122): default `offsetStart: 100` disables the Previous button whenever `scrollLeft <= 100px`, preventing scrolling all the way back to `0`.
    - `lib/js/ui/overflow-scroller-pager.js` (lines 48, 70–71): if `scrollLeft > 0` and `slideBeforeIndex === -1`, falls back to returning `400` (scrolling forward instead of `0`).

- **Fix `tooltip.js` `destroy()` & `destroyHandlers()` bugs** (bonus bug found during audit)
  - File: `lib/js/ui/tooltip.js`
  - Issues:
    - Line 148: `destroy()` calls `this.destroyDisplay()`, which does not exist.
    - Line 229: `destroyHandlers()` does `const { trigger } = this;` instead of `this.elements`.

- **Fix `popover.js` instance lookup key mismatch** (bonus bug found during audit)
  - File: `lib/js/ui/popover.js` (lines 46, 55)
  - Issue: `instances.has(element)` checks the trigger element, while `instances.set(elements, ...)` keys by the `elements` wrapper object, so duplicate checks never match.

- **Fix `collapsible.js` `destroyTemporaryHandlers()` typo** (bonus bug found during audit)
  - File: `lib/js/ui/collapsible.js` (line 169)
  - Issue: Checks `if (onDocumentClick)` instead of `if (onDocumentKeydown)` before removing the `keydown` listener.

- **Complete JSDoc & SSR guard in `slider.js`** (`reference/todos/js.todo`, `reference/todos/bundle.todo`)
  - File: `lib/js/ui/slider.js`
  - Issues:
    - Missing JSDoc on methods (`constructor`, `goto`, `setup`, `setupSwipe`, `onSwipe`, `createControls`, `createNav`, `emit`).
    - Line 223: `ensureTransitionEnds` has `@param {number} element` typo.
    - Lines 111–123: `Slider._initializeGlobals()` does not guard `addEventListener` / `matchMedia` with `isBrowser()`.

- **Replace `delete obj.prop` usage** (`reference/todos/project.todo`)
  - Files:
    - `lib/js/ui/popover.js` (line 74: `delete options.floating;`)
    - `lib/js/ui/scrollpoint.js` (line 140: `delete options.rootSelector;`)
