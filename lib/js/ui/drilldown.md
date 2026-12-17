---
intro: General-purpose, N-level stacking drilldown navigation behavior managing panel stacks, accessible inert states, focus restoration, directional slide classes, and automatic reset on dialog close.
relatedScss:
  - drilldown
  - menu-stack
---

## Overview

The `drilldown` module manages a container holding two or more named panels arranged as a navigable stack. Only one panel is active and interactive at a time; all inactive panels are automatically marked `inert` and `aria-hidden="true"`.

Because `drilldown` is styling-agnostic regarding panel contents, existing components such as [`.menu-stack`](/scss/components/navigation/menu-stack/) can be placed directly inside `.drilldown__panel` elements.

## Basic N-Level Usage

```html
<div class="drilldown" data-ulu-drilldown>
  <div class="drilldown__panel" data-ulu-drilldown-panel="main">
    <nav class="menu-stack" aria-label="Main Navigation">
      <ul class="menu-stack__list">
        <li class="menu-stack__item">
          <a class="menu-stack__link" href="/guide/">Guides</a>
        </li>
        <li class="menu-stack__item">
          <button type="button" class="menu-stack__link" data-ulu-drilldown-target="javascript">
            <span class="menu-stack__link-text">JavaScript</span>
            <span class="fas fa-chevron-right" aria-hidden="true"></span>
          </button>
        </li>
      </ul>
    </nav>
  </div>

  <div class="drilldown__panel" data-ulu-drilldown-panel="javascript" data-ulu-drilldown-parent="main">
    <nav class="menu-stack" aria-label="JavaScript Section">
      <div class="drilldown__header">
        <button type="button" class="menu-stack__link" data-ulu-drilldown-back>
          <span class="menu-stack__link-icon fas fa-chevron-left" aria-hidden="true"></span>
          <span class="menu-stack__link-text">Back to Main Menu</span>
        </button>
      </div>
      <ul class="menu-stack__list">
        <li class="menu-stack__item">
          <button type="button" class="menu-stack__link" data-ulu-drilldown-target="ui">
            <span class="menu-stack__link-text">UI Modules</span>
            <span class="fas fa-chevron-right" aria-hidden="true"></span>
          </button>
        </li>
      </ul>
    </nav>
  </div>

  <div class="drilldown__panel" data-ulu-drilldown-panel="ui" data-ulu-drilldown-parent="javascript">
    <nav class="menu-stack" aria-label="UI Modules">
      <div class="drilldown__header">
        <button type="button" class="menu-stack__link" data-ulu-drilldown-back>
          <span class="menu-stack__link-icon fas fa-chevron-left" aria-hidden="true"></span>
          <span class="menu-stack__link-text">Back to JavaScript</span>
        </button>
      </div>
      <ul class="menu-stack__list">
        <li class="menu-stack__item">
          <a class="menu-stack__link" href="/javascript/ui/drilldown/">Drilldown</a>
        </li>
      </ul>
    </nav>
  </div>
</div>
```

## Contextual Initial Panel

Pass `{ "initial": "javascript" }` in `data-ulu-drilldown` to open directly on a nested panel. When panels declare `data-ulu-drilldown-parent`, the navigation stack is automatically pre-seeded with the full ancestor chain (e.g. `["main", "javascript"]`) so clicking `data-ulu-drilldown-back` pops back to `"main"` and restores focus to the matching `[data-ulu-drilldown-target="javascript"]` button.

```html
<div class="drilldown" data-ulu-drilldown='{ "initial": "javascript", "resetOnDialogClose": true }'>
  <!-- panels -->
</div>
```

## Usage Inside `modal-builder` / `dialog`

When `resetOnDialogClose` is `true` (the default), `Drilldown` listens for `ulu:dialog:close` on its closest ancestor `<dialog>` and silently resets back to the initial panel (`{ animate: false, focus: false }`) so reopening the drawer always starts in its contextual state.

**Important initialization order:** Because `modal-builder` moves `[data-ulu-modal-builder]` children into a newly created `<dialog>`, always run `modalBuilderInit()` before `dialogInit()` and `drilldownInit()`:

```javascript
import { modalBuilderInit, dialogInit, drilldownInit } from "@ulu/frontend";

modalBuilderInit();
dialogInit();
drilldownInit();
```

## Data Attributes

- `data-ulu-drilldown` — Marks the root container; accepts optional JSON config.
- `data-ulu-drilldown-panel="<id>"` — Marks a panel and assigns its unique key within this drilldown instance.
- `data-ulu-drilldown-parent="<parentId>"` — Optional logical parent panel ID used to pre-seed the navigation stack when starting on or jumping to a nested panel.
- `data-ulu-drilldown-target="<id>"` — On a `<button type="button">` inside a panel: pushes the target panel onto the stack.
- `data-ulu-drilldown-back` (or `data-ulu-drilldown-back="<id>"`) — Pops the current panel off the stack, or navigates back to a specific `<id>` if provided.
- `data-ulu-drilldown-focus` — Optional attribute on an element inside a panel to designate the preferred focus target when entering that panel.

## Events

- **`ulu:drilldown:change`** — Dispatched on the container element (`bubbles: true`) whenever the active panel changes.
  - `event.detail`: `{ instance, previousId, currentId, previousPanel, currentPanel, direction, stack }`
  - `direction`: `"forward" | "backward" | "reset" | "none"`

## Programmatic API

Retrieve an initialized instance from a DOM element using `drilldownInitializer.getInstance(element)`:

```javascript
import { drilldownInitializer } from "@ulu/frontend";

const el = document.querySelector("[data-ulu-drilldown]");
const drilldown = drilldownInitializer.getInstance(el);

drilldown.push("javascript");
drilldown.back();
drilldown.goTo("ui");
drilldown.reset();
```

