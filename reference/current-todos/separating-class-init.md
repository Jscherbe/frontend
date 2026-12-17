# Separating UI Classes and Declarative Initializers — Discussion Notes

> **Status:** Deferred until after `ComponentInitializer` & `ComponentInstance` updates are complete.

## Context

Currently `lib/js/ui/` uses two different file-organization patterns:

- **Split (standalone primitive class + separate declarative wrapper):**
  - `tab-manager.js` (`TabManager`) + `tabs.js` (`tabsInit`, `tabsInitializer`)
  - `overflow-scroller.js` (`OverflowScroller`) + `scroll-slider.js` (`scrollSliderInit`, `scrollSliderInitializer`)
  - `collapsible.js` (`Collapsible`, no initializer) + `popover.js` (`Popover` extends `Collapsible`, plus `popoverInit` / `popoverInitializer`)
  - Pure programmatic classes with no initializer: `breakpoints.js`, `resizer.js`, `programmatic-modal.js`
- **Combined (class + `initializer` + `init()` in one file):**
  - `drilldown.js`, `flipcard.js`, `popover.js`, `scroll-anchors.js`, `scrollpoint.js`, `slider.js`, `switch.js`, `tooltip.js`
- **Functional / declarative-only (no class):**
  - `dialog.js`, `details-group.js`, `grid.js`, `modal-builder.js`, `page.js`, `print.js`, `print-details.js`, `proxy-click.js`, `theme-toggle.js`

## Key Constraints & Trade-offs to Evaluate

### 1. Documentation Site & MCP Impact (Major Factor)
- `site/src/plugins/jsdoc/index.js` iterates over every `@module` in `lib/js/**/*.js` and generates **one documentation page per module** under `site/pages/javascript/`.
- Each page pulls from `site/src/utils/doc-graph.js` (`graph.jsModules[baseKey]`) to wire together:
  - Colocated `.md` intro/guide files
  - Interactive demos (`*.demo.html` / demo links)
  - `knownAttributes` (`data-ulu-*`)
  - `usedInScss` cross-links to SCSS component pages
  - Public `@ulu/frontend` export mappings
  - MCP JSDoc provider data (`site/mcp/data/jsdoc.json`)
- **Problem if we split files:** Splitting `tooltip.js` into e.g. `tooltip.js` + `tooltip-init.js` (or `tooltip-class.js`) would generate two separate doc pages per component, fragmenting demos, SCSS cross-links, and attribute docs — unless `site/src/plugins/jsdoc/index.js` and `doc-graph.js` are updated to group paired files into a single page (or share a `@module` name / subfolder convention).

### 2. Tree-Shaking & Bundling
- `vite.config.js` builds `dist/es/` with `preserveModules: true`, and `package.json` declares `"sideEffects": ["dist/es/core/events.js", "dist/umd/ulu-frontend.umd.js"]`.
- Consumers typically import from the flat barrel (`@ulu/frontend`).
- **Worth verifying:** When a consumer imports *only* a class (e.g. `import { Drilldown } from "@ulu/frontend"`) from a combined file that also creates `export const initializer = new ComponentInitializer(...)` at top level:
  - Does Rollup/Vite drop `initializer` and `ComponentInitializer` cleanly, or does `new ComponentInitializer(...)` / `initializer.attributeSelector(...)` look side-effectful to bundlers (and/or pull in `events.js` because `events.js` is listed in `sideEffects`)?
  - If bundlers retain `ComponentInitializer` + `events.js`, check whether `/*#__PURE__*/` annotations or splitting files makes a measurable bundle-size difference in practice (especially for classes shared with the Vue companion library).

### 3. Internal Discoverability vs. Maintenance Overhead
- **Pros of splitting:** Clear boundary between pure programmatic classes (framework-agnostic, safe for Vue) and CMS/static-site `data-ulu-*` initializers; easier for internal devs to see which modules are pure classes vs. DOM enhancers.
- **Cons of splitting:** Doubles file count for 8+ components, requires updating `lib/js/ui/index.js` (barrel exports stay backwards-compatible, though deep imports `./js/ui/*` could shift), and requires JSDoc/doc-graph changes so docs stay unified per component.

## Options to Compare in the Next Discussion

1. **Keep combined for 1:1 components, split only reusable primitives** (current organic rule: `TabManager`/`tabs`, `OverflowScroller`/`scroll-slider`, `Collapsible`/`popover`). Verify tree-shaking with a quick bundle check; add `/*#__PURE__*/` if needed. Zero doc-site churn.
2. **Split into subfolder or paired files per component** (e.g. `lib/js/ui/tooltip/tooltip.js` + `init.js` or `tooltip-init.js`) AND update `site/src/plugins/jsdoc/index.js` + `doc-graph.js` to merge paired files under one doc page (which could also improve existing split pairs like `tabs`/`tab-manager` and `scroll-slider`/`overflow-scroller`).
3. **Keep combined files, improve JSDoc organization** (ties into the "Reduce public class surface & improve JSDoc output" todo — clearly separate "Declarative Init" vs. "Programmatic Class API" sections on a single page).

## Questions to Answer Then
- Should existing split modules (`tabs`/`tab-manager`, `scroll-slider`/`overflow-scroller`) stay separate pages in docs or merge visually?
- Are deep imports (`@ulu/frontend/js/ui/...`) considered part of the public contract (note `"./js/*"` is in `package.json` `exports`)?
- Does a quick Rollup/Vite tree-shaking test show any real cost to combined files?
