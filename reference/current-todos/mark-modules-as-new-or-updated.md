# Task: Backfill `@since` and `@updated` Module Annotations

## Goal

Add module-level `@since` annotations to **all** documented SCSS and JS modules in `lib/`, and add `@updated` annotations to existing modules that received notable upgrades or breaking changes in recent releases (`0.7.0`–`0.8.0`).

Do **not** create any separate manifest/JSON file — all metadata must live inside the SassDoc / JSDoc comments of the source files in `lib/`.

---

## How the System Works

The docs pipeline already parses module-level `@since` and `@updated` tags automatically:

- **Config**: `site/src/data/site.js` (`moduleStatus.new.minorRange: 2` → shows `New` for `>= 0.6.0` on `0.8.x`; `moduleStatus.updated.minorRange: 1` → shows `Updated` for `>= 0.7.0` on `0.8.x`).
- **Parser & rendering**: `site/src/utils/module-status.js`, `site/src/plugins/sassdoc/index.js`, `site/src/plugins/jsdoc/index.js`, `site/eleventy.config.js`.
- **Display behavior**:
  - `@since` within the `new` range → `New` badge in sidebar + `New in vX.Y.Z` tag in page header.
  - `@since` older than the `new` range → no sidebar badge, `Since vX.Y.Z` tag in page header.
  - `@updated` within the `updated` range (when not already `New`) → `Updated` badge in sidebar (with `data-ulu-tooltip`) + `Updated in vX.Y.Z` tag with info icon and `data-ulu-tooltip` in page header.

---

## Annotation Syntax

### SCSS Modules (`lib/scss/**`)

Place `@since` (and optional `@updated`) inside the file's top-level SassDoc **poster comment** (`//// ... ////`), right under `@group`:

```scss
////
/// @group switch
/// @since 0.8.0
/// Styling for the switch component (single toggle switches and switch groups)
////
```

With an `@updated` entry (keep the description concise — it is shown inside a tooltip):

```scss
////
/// @group tabs
/// @since 0.0.1
/// @updated 0.8.0 - Uses overflow: clip for sticky compatibility
/// Tab interface component styles, for aria based tab interface
////
```

**Important for SCSS:**
- `@since` and `@updated` **must** be inside the `//// ... ////` poster comment to be treated as module-level metadata. Do not place them on individual `$config` maps or `@mixin` definitions (those are item-level).
- Multiple `@updated` lines are supported if needed (the parser picks the highest version for the badge).

### JS Modules (`lib/js/**`)

Place `@since` (and optional `@updated`) inside the file's top-level `@module` JSDoc block:

```js
/**
 * @module switch
 * @since 0.8.0
 * @description Manages toggle switches and segmented control groups
 */
```

With `@updated`:

```js
/**
 * @module tabs
 * @since 0.0.1
 * @updated 0.8.0 - Migrated to ComponentInstance
 * @description ...
 */
```

### General Docs Pages (`site/pages/guide/**`)

Add `since` (and optional `updated`) directly in the page's YAML frontmatter:

```yaml
---
title: Installation
weight: 10
since: "0.0.1"
---
```

With an optional `updated` entry (either a single string or a YAML list):

```yaml
---
title: Theming
since: "0.0.1"
updated: "0.8.0 - Added menu-link palette tokens"
---
```

---

## Scope: Files to Tag

### Include
- **SCSS Core**: `lib/scss/_*.scss` (excluding `_index.scss`)
- **SCSS Base**: `lib/scss/base/_*.scss` (excluding `_index.scss`)
- **SCSS Helpers**: `lib/scss/helpers/_*.scss` (excluding `_index.scss`)
- **SCSS Components**: `lib/scss/components/**/_*.scss` (excluding `_index.scss` category barrels)
- **JS UI**: `lib/js/ui/*.js` (excluding `index.js`)
- **JS Core**: `lib/js/core/*.js` (excluding `index.js`)
- **JS Utils**: `lib/js/utils/*.js` (excluding `index.js`)
- **Guide Pages**: `site/pages/guide/**/*.md` (set `since: "0.0.1"` on all guide pages for consistency)

### Skip
- `lib/scss/deprecated/**`
- `lib/scss/stylesheets/**`
- Barrel/index files (`_index.scss`, `index.js`)
- Auto-generated docs files in `site/pages/scss/`, `site/pages/javascript/`, and `docs/` (do **not** edit generated output directly)

### Already Tagged (Reference Examples)
- `lib/scss/components/forms/_switch.scss` (`@since 0.8.0`)
- `lib/js/ui/switch.js` (`@since 0.8.0`)
- `lib/scss/components/collapsible/_tabs.scss` (`@updated 0.8.0 - ...` — **still needs `@since` added**)

---

## How to Determine Versions

1. **Trace `CHANGELOG.md`** from top (`0.8.0`) to bottom to identify the version each SCSS and JS module was first introduced.
2. **Double-check ambiguous cases with git history** if needed (e.g., `git log --diff-filter=A --follow -- <path>` cross-referenced with release versions/tags), especially for modules that were moved into subfolders during refactors.
3. **Default fallback**: If a module is not listed as newly added in `CHANGELOG.md` (i.e., it existed from the first release), mark it as:
   - `@since 0.0.1`
4. **Guidelines for `@updated` (for `0.7.0`–`0.8.0`)**:
   - Add `@updated <version> - <short summary>` only for **notable** upgrades or breaking changes (e.g., breaking API/selector changes, major new features/modifiers, architecture migrations like `ComponentInstance`, `data-grid` gap rewrite, `form` core separation, `tabs` BEM migration, `menu-stack` split items/actions, etc.).
   - Skip `@updated` for minor bugfixes.
   - Skip `@updated` on modules whose `@since` is already `>= 0.6.0` (since `New` already takes precedence over `Updated`).
   - Keep descriptions to one short, scannable phrase suitable for a tooltip.

---

## Constraints & Output

- **Do not run `npm run dev` or test/build commands** — the user runs the dev server and tests manually.
- Only modify source files under `lib/scss/`, `lib/js/`, and hand-authored guide pages under `site/pages/guide/`.
- When finished, provide a concise summary listing:
  1. Modules tagged with `@since` in `0.6.0`–`0.8.0` (which will show the `New` badge).
  2. Modules tagged with `@updated` in `0.7.0`–`0.8.0` (which will show the `Updated` badge).
  3. Modules tagged with older `@since` versions (e.g., `0.1.0`–`0.5.x`) vs. default `0.0.1`.
  4. Any edge cases or modules that lacked a poster/`@module` header and needed one added.
