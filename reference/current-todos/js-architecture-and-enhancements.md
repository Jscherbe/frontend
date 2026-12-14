# JS Architecture & Component Enhancements

Larger JS architecture ideas and component enhancements from `reference/todos/js.todo` and `reference/todos/project.todo` (most need Q/A before starting).

## Tasks / Decisions

- **Uniform instance management & `ComponentInstance` base class** (`reference/todos/js.todo`, `reference/todos/project.todo`)
  - Files: `lib/js/core/component.js` (lines 217–219, commented out `ComponentInstance`) and `lib/js/ui/*.js`
  - Issue: UI modules currently manage/store/destroy instances inconsistently (`WeakMap`, `Array`, static properties, or none). Decide whether to implement a shared `ComponentInstance` / instance registry pattern.

- **Async / Promise `ComponentInitializer` setup** (`reference/todos/js.todo`)
  - File: `lib/js/core/component.js` (lines 80–84)
  - Issue: `setupElements()` is synchronous (`forEach`) and marks elements initialized regardless of setup success.

- **Consistent separation of initializers and classes** (`reference/todos/project.todo`)
  - Files: `lib/js/ui/`
  - Issue: Some modules split class & initializer (`tabs.js`/`tab-manager.js`, `scroll-slider.js`/`overflow-scroller.js`) while others export both from one file (`popover.js`, `tooltip.js`, `slider.js`, `drilldown.js`, `scroll-anchors.js`).

- **`tooltip.js` `baseClass` template & `updateContent()` method** (`reference/todos/js.todo`)
  - File: `lib/js/ui/tooltip.js` (lines 99–107)
  - Issue: `template()` hardcodes `popover popover--tooltip`, and content is only set once in `createContentElement()` (no method to dynamically update content, e.g. copy button feedback).

- **`list-grid-switcher` promotion** (`reference/todos/js.todo`, `reference/todos/scss.todo`)
  - File: `site/src/js/list-grid-switcher.js`
  - Decision: Promote to `lib/js/ui/` as a library module or keep it docs-only?

- **`collapsible.js` `focusoutCloses` option** (`reference/todos/project.todo`)
  - File: `lib/js/ui/collapsible.js` (lines 18, 70–87)
  - Decision: Keep as opt-in (`false` by default) or remove?

- **Reduce public class surface & improve JSDoc output** (`reference/todos/js.todo`)
  - Files: `lib/js/ui/*.js`, `site/src/plugins/jsdoc/`
  - Idea: Trim public properties/methods on JS classes to what users need and make generated JSDoc output clearer.
