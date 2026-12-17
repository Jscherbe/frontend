# JS Lifecycle Consistency, Scoped Context Init, Dynamic DOM, & Package Polish

Builds directly on `0.8.0`'s `ComponentInstance` and `ComponentInitializer` architecture (`lib/js/core/component.js`) to make the JS layer uniformly ergonomic for CMS/AJAX integrations, framework wrappers, and tree-shaken builds.

> **Why grouped together:** All of these refine the JS initialization contract, remaining non-migrated modules, and package/bundler configuration around the JS API.
>
> **Related TODOs (Read Before Starting):**
> - `reference/current-todos/js-bugs-and-fixes.md` (concrete bugs in `theme-toggle.js`, `breakpoints.js`, `overflow-scroller`, `slider.js`, etc.)
> - `reference/current-todos/separating-class-init.md` (deferred discussion on combined vs. split class/init files)

---

## Project Context for Agents

- **Core files:**
  - `lib/js/core/component.js` — `ComponentInitializer` (already accepts `config.context` in `init()`, `setupElements()`, `updateElements()`, `getInstances()`, `destroyAll()`) and `ComponentInstance`
  - `lib/js/core/events.js` — `pageModified`, `pageResized`, `beforePrint`, `afterPrint`
  - `lib/js/ui/index.js` — flattened barrel exports
  - `package.json` & `vite.config.js`
- **Current gap discovered during audit:**
  - 17 of 19 `export function init()` wrappers in `lib/js/ui/` accept **zero arguments** (`dialog.js`, `tabs.js`, `popover.js`, `tooltip.js`, `drilldown.js`, `flipcard.js`, `switch.js`, `slider.js`, `scroll-slider.js`, `scroll-anchors.js`, `scrollpoint.js`, `details-group.js`, `modal-builder.js`, `proxy-click.js`, `theme-toggle.js`, `print.js`, `page.js`), even though `ComponentInitializer.init()` already supports `context`!
  - Only `grid.js` (`init(classes)`) and `print-details.js` (`init(options)`) accept parameters.

---

## 1. Consistent Scoped `context` Support Across `init()` Exports

### Problem
In CMS environments (`Drupal.behaviors.attach(context)`), HTMX swaps (`htmx:afterSwap`), Turbo frames, or AJAX-loaded modals, developers need to initialize (and later tear down) components inside a specific DOM subtree rather than re-scanning the entire `document`.

### Proposal
- Update UI module `init()` functions to accept an optional parameter (e.g., `init(context = document)` or `init({ context = document, ... } = {})` — decide uniform signature!) and pass `context` through to `initializer.init(...)`.
- Carefully check `ComponentInitializer.init()` behavior when called with a subtree `context` **and** `coreEvents: ["pageModified"]`:
  - Currently `init()` attaches a document-level `pageModified` listener closing over `config` (including `config.context`). If a user calls `tabsInit(fragment)` twice for two different fragments, `listenerKey` (`${ eventName }::${ keyScope }`) deduplicates and keeps the *first* fragment's `config`!
  - Decide whether scoped `init(fragment)` should run `setupElements({ ...config, context })` without rebinding `coreEvents`, or track document-level `init()` separately from scoped `setup(context)` / `mount(context)` calls.
- Consider whether an optional convenience helper (or documented pattern) for registering/initializing/destroying a chosen set of ULU initializers on a `context` makes sense without hurting tree-shaking.

---

## 2. Optional `MutationObserver` Bridge for `pageModified`

### Problem
Dynamic DOM initialization currently relies on consumers manually firing `dispatchCoreEvent("pageModified", document)` after AJAX/HTMX/Turbo/client updates.

### Proposal
- Add a small, **opt-in** utility (e.g., `observePageModifications(root = document.body, options)` in `lib/js/core/events.js` or `lib/js/utils/`) that watches childList mutations with a `MutationObserver`, debounces/batches them, and dispatches `pageModified`.
- Must return a `disconnect` / `stop` function (or support `AbortSignal`) and be completely tree-shakable / never run automatically unless called.
- Guard against infinite loops (e.g., ignore attribute-only changes like `data-ulu-*-init` by observing `{ childList: true, subtree: true }` and ignoring mutations that only add/remove ULU's own portal/tooltip elements if needed).

---

## 3. Finish `ComponentInstance` Migration & Lifecycle Cleanup

### Remaining Non-Migrated Modules to Audit
- **`lib/js/ui/programmatic-modal.js` (`ProgrammaticModalManager`)**:
  - Still manages its own `Logger` and listeners manually instead of extending `ComponentInstance`.
  - Concrete bugs found in current code:
    - `setupTriggers()` (lines 36–42) queries `:not([${ triggerInitAttr }])` but **never sets `triggerInitAttr`** on the triggers, causing duplicate `click` listeners on every `pageModified`!
    - `destroy()` (lines 43–49) removes trigger click listeners but **never removes the `document` `pageModified` listener** attached at line 33!
    - Line 53 accesses `content.id` before the `if (!content)` null check at line 69!
- **`lib/js/ui/resizer.js` (`Resizer`)** and **`lib/js/ui/breakpoints.js` (`BreakpointManager`)**:
  - Evaluate whether extending `ComponentInstance` makes sense for uniform `on()`, `addCleanup()`, `emit()`, `destroy()`, and `Logger` consistency (while keeping `BreakpointManager` SSR-safe — see `js-bugs-and-fixes.md`).
- **`lib/js/ui/print.js`, `print-details.js`, `page.js`**:
  - Verify whether `destroy()` / cleanup or idempotency guards are needed if called multiple times.

---

## 4. Package & Build Polish (`package.json` & `vite.config.js`)

### Optional Peer Dependencies (`package.json`)
- Currently `peerDependencies` lists `@floating-ui/dom`, `@ulu/utils`, and `swipe-listener` without `peerDependenciesMeta`.
- Consumers who only use SCSS or `dialog`/`tabs`/`switch` shouldn't be forced to install `@floating-ui/dom` or `swipe-listener`.
- Add `peerDependenciesMeta`:
  ```json
  "peerDependenciesMeta": {
    "@floating-ui/dom": { "optional": true },
    "swipe-listener": { "optional": true }
  }
  ```
- Verify whether `@ulu/utils` should remain required (used by core `component.js` and `events.js`).

### Align JS Build Target (`vite.config.js`)
- `vite.config.js` line 69 currently sets `target: "es2015"` (with an existing comment noting moving to `es2020` in the near future).
- Meanwhile, the library already relies on `AbortController`, `IntersectionObserver`, native `<dialog>`, and `.browserslistrc` (`last 4 versions`, `> 0.2%`).
- Bump `build.target` (e.g., `"es2020"` or `"es2022"`) and measure bundle size reduction on both `dist/es` and `dist/umd`.

---

## Decisions Needed (Q&A)
1. Preferred parameter shape for `init()` across UI modules: `init(context)` vs. `init({ context, ... })` vs. adding a separate `setup(context)` method?
2. Should `ProgrammaticModalManager`, `Resizer`, and `BreakpointManager` all extend `ComponentInstance`?
3. Confirm target ES version (`es2020` vs `es2022`) for `vite.config.js`.

---

## Verification
- Unit tests for scoped `context` initialization/teardown, `MutationObserver` bridge (including loop prevention), and `ProgrammaticModalManager` fixes.
- Verify `npm run build` output sizes and tree-shaking behavior.
- Update `CHANGELOG.md` and `site/pages/guide/javascript-system.md`.
