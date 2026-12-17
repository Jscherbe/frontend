# Road to 1.0: CI, SCSS & JS Tests, SSR Verification, Types/JSDoc, & Onboarding

Quality, verification, type-contract, and adoption infrastructure that turns a feature-rich `0.8.x` library into a confident, maintainable `1.0`.

> **Why grouped together:** These tasks establish automated verification and consumer-facing polish (tests, CI, `.d.ts` quality, and onboarding/migration docs) rather than adding new runtime features. They can be tackled incrementally or as a release-hardening sprint.

---

## Project Context for Agents

- **Test setup:** `vitest` (`^3.2.0`) + `happy-dom` (`^17.4.2`) configured in `vitest.config.js` and `tests/setup.js`.
  - **User rule:** Remember that the user prefers to run tests and dev servers manually and share the output — do not run `npm test` / `npm run dev` without checking first if working in an interactive session with the user.
- **Type generation:** `tsconfig.json` (`allowJs: true`, `strict: true`, `declaration: true`) + `vite-plugin-dts` in `vite.config.js` emitting `dist/es/index.d.ts`.
- **Docs & MCP:** Eleventy site in `site/`, JSDoc plugin in `site/src/plugins/jsdoc/`, SassDoc in `@ulu/sassdoc-to-markdown`, MCP provider in `dist/mcp-data.json` (`npm run build:mcp-data`).
- **Related TODOs:**
  - `reference/current-todos/docs-and-package-cleanup.md` (unused `devDependencies`, minor docs site fixes)
  - `reference/current-todos/js-architecture-and-enhancements.md` (reduce public class surface & improve JSDoc output)

---

## 1. Automated CI (`.github/workflows/`)

### Problem
There is currently no `.github/` directory or CI workflow. Regressions in tests, TypeScript declarations, Sass compilation, or Vite builds are only caught manually.

### Proposed Workflow(s)
- **PR / Push CI (`ci.yml`):**
  - Install dependencies (`npm ci`)
  - Run `npm test` (Vitest JS + SCSS + SSR tests)
  - Run `npx tsc --noEmit` (or verify `dts` generation cleanly)
  - Run `npm run build` (both `build:es` and `build:umd`)
  - Optional: verify `npm run docs:build` & `npm run build:mcp-data` succeed without errors.

---

## 2. SCSS Compilation & Contract Test Suite

### Problem
There are currently **zero automated tests for `lib/scss/`**. Because ULU relies on a custom Sass global map getter/setter architecture (`ulu.*-set`, `selector.set-prefix`, `themes`, `breakpoints`, dynamic `@forward`), subtle regressions (broken `@use`, missing fallback keys, selector prefix leaks, theme token mismatches) can slip through unnoticed.

### Proposed Vitest + `sass-embedded` Tests
Using `sass-embedded` (already in `devDependencies`) inside Vitest (`tests/scss/` or `lib/scss/*.test.js`):
1. **Full stylesheet compilation:** `lib/scss/stylesheets/full.scss`, `base-styles.scss`, `component-styles.scss`, `helper-styles.scss` compile with zero errors/warnings.
2. **Standalone component isolation:** Each component partial in `lib/scss/components/` can be `@use`d and its `styles()` emitted independently without hidden undeclared dependencies.
3. **Configuration propagation contracts:**
   - Custom `selector.set-prefix("custom-")` prefixes component and helper classes properly.
   - Custom `color.set(...)` and `breakpoint.set-sizes(...)` propagate into components and `--breakpoint-order` CSS var.
   - `themes.set-tokens(...)` + `base-themes-styles()` emits default `:root`, theme classes, `color-scheme`, and `.theme-inverse` without warnings.
   - Core `form` + `form-theme` forwarding and legacy `deprecated/base-layout-flex` opt-in still compile cleanly.

---

## 3. JS Test Coverage Gaps & Node/SSR Smoke Test

### Current JS Test Coverage in `lib/js/ui/`
- **Tested (10):** `breakpoints`, `collapsible`, `details-group`, `dialog`, `drilldown`, `flipcard`, `proxy-click`, `scroll-anchors`, `tab-manager`, `theme-toggle` (plus core `component`, `events`, `logger`, `settings`, and utils `css`, `dom`, `id`).
- **Untested UI modules (15):**
  - High priority (stateful / DOM-heavy): `popover.js`, `tooltip.js`, `switch.js`, `slider.js`, `overflow-scroller.js`, `overflow-scroller-pager.js`, `scrollpoint.js`, `modal-builder.js`, `programmatic-modal.js`, `tabs.js`, `resizer.js`
  - Lower priority (thin wrappers): `grid.js`, `scroll-slider.js`, `print.js`, `print-details.js`, `page.js`
- **Untested utils:** `floating-ui.js`, `file-save.js`, `dialog.js`, `iframe.js`, `pause-youtube-video.js`, `font-awesome.js`.

### Node / SSR Smoke Test
- Add a Vitest test running in `@vitest-environment node` (no `window` / `document` / `localStorage` / `matchMedia`) that imports `@ulu/frontend` (`lib/js/index.js`) and verifies:
  - Importing every export throws zero errors in Node/SSR.
  - Calling safe constructors / utility helpers in SSR degrades gracefully (paired with fixes in `js-bugs-and-fixes.md`).

---

## 4. Stronger JSDoc `@typedef`s for `.d.ts` & MCP Context

### Problem
`tsconfig.json` emits TypeScript declarations from JS + JSDoc, and `site/src/plugins/jsdoc/` feeds both the docs site and `dist/mcp-data.json`. Currently, many component option parameters and `ulu:*` CustomEvent `detail` payloads are typed as generic `{Object}` instead of structured `@typedef` shapes.

### Scope
- Define explicit `@typedef` blocks for component option objects (matching `static defaults`) and CustomEvent `detail` payloads across `lib/js/ui/` and `lib/js/core/`.
- Note user's JSDoc preference: capitalized primitive types (`String`, `Number`, `Boolean`) — verify TypeScript `.d.ts` output handles or normalizes these cleanly (`vite-plugin-dts` / `tsc`).
- Check generated `dist/es/**/*.d.ts` to ensure no unexpected `any` leakage or broken type imports.

---

## 5. Consumer Onboarding Recipes & Migration Guide

### Problem
As noted in `reference/principles/overall-system-design.md`, ULU's custom Sass getter/setter architecture is powerful but carries upfront cognitive load for new developers. Additionally, `0.8.0` introduces several meaningful breaking changes.

### Scope
- **Starter Config Recipes** (in `site/pages/guide/`):
  - Minimal Traditional/CMS Site (SCSS config + selective JS init)
  - Light/Dark Theme Starter (`themes.set-tokens`, `base-themes-styles`, `themeToggleInit`)
  - Drupal / CMS Integration (`form` Drupal mode, `Drupal.behaviors`, `pageModified`, custom prefix)
  - Modern Framework Integration (Vite + Vue / React using SCSS + selective JS primitives)
- **Upgrade / Migration Guide (`0.7.x -> 0.8.0`)**:
  - `form-theme` -> core `form` module split & checkbox/radio scoping (`.form-theme--auto`)
  - `data-grid` switch to `gap` (gutters are full gap now — multiply custom gutters by 2x; `[data-grid-container]` removed)
  - `layout-flex-*` deprecation -> new `pack` component
  - `ComponentInstance` / `ComponentInitializer` registry replacing undocumented `*Instances` exports and DOM expandos
  - `Switch` event rename (`switch:change` -> `ulu:switch:change`)
  - `BreakpointManager` automatic `--breakpoint-order` sync

---

## Decisions Needed (Q&A)
1. Should GitHub Actions CI run on Node LTS (e.g., Node 22) only, or a matrix?
2. Which untested JS modules are highest priority for `0.8.0` vs. post-`0.8.0`?
3. Should the `0.7 -> 0.8` migration guide live as a dedicated page under `site/pages/guide/` or inside `CHANGELOG.md`?
