# Docs & Package Cleanup

Remaining docs site fixes, `package.json` cleanup, and optional docs/tooling enhancements from `reference/todos/docs.todo`, `reference/todos/bundle.todo`, and `reference/todos/project.todo`.

## Concrete Fixes

- **Remove unused `devDependencies` from `package.json`** (`reference/todos/docs.todo`)
  - File: `package.json` (lines 96–135)
  - Unused packages spotted:
    - `@11ty/eleventy-navigation` (replaced by `@ulu/eleventy-plugin-nav-tree`)
    - `algoliasearch`, `instantsearch.js` (replaced by local `site/src/js/search.js`)
    - `autoprefixer` (only mentioned in a comment in `site/src/plugins/sass/defaults.js:20`)
    - `chokidar`, `mime-types`
    - `sharp`, `svgo`, `vite-plugin-image-optimizer`

- **Change fullscreen exit `X` button to a back button** (`reference/todos/docs.todo`)
  - File: `site/src/templates/partials/fullpage-header.njk` (lines 17–23)
  - Issue: Renders `<span class="css-icon css-icon--close">` with `aria-label="Exit"`, which looks like a modal close button instead of a back button.

- **Add missing examples to `card` demo** (`reference/todos/docs.todo`)
  - File: `lib/scss/components/elements/_card.demo.html`
  - Missing: overlay card demo and icon-in-image-space card demo.

- **Confirm tree-shaking changelog notes & retire `bundle.todo`** (`reference/todos/bundle.todo`)
  - Files: `CHANGELOG.md`, `reference/todos/bundle.todo`
  - Issue: Tree-shaking `sideEffects` and lazy constructor listeners in `slider.js` / `breakpoints.js` are done; verify whether changelog notes are still needed.

## Optional Enhancements (Shave Down as Needed)

- **Component status tags** (`new`, `tested on SR`, etc.) in docs (`reference/todos/docs.todo`)
- **Group `utils` functions logically** instead of source definition order (`reference/todos/docs.todo`)
- **Extract remaining local docs plugins** (`code-preview`, `jsdoc`, `options-table`, `doc-graph` in `site/src/`) for reuse in `frontend-vue` (`reference/todos/docs.todo`, `reference/todos/project.todo`)
- **Custom heading parser** so non-markdown demos get jump-to TOC links (`site/eleventy.config.js` lines 23–27, 46) (`reference/todos/docs.todo`)
- **Standalone CDN component stylesheets & config scaffolding** (`reference/todos/project.todo`)
