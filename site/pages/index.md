---
title: "@ulu/frontend"
intro: A modular Sass and styling-agnostic JavaScript toolkit—use the full system or pick individual components à la carte.
layout: default
toc: false
---

<div class="layout-flex layout-flex--wrap margin-bottom-large" style="gap: 0.75rem;">
  <a href="/guide/installation/" class="button button--primary">Get started</a>
  <a href="/components/" class="button button--outline">Browse components</a>
</div>

## How It Works

1. **Install:** `npm install @ulu/frontend`
2. **Output styles:** Import the full stylesheet or individual Sass modules (`@use "@ulu/frontend/scss/stylesheets/full"`).
3. **Add markup:** Use component classes (e.g. `.modal`, `.card`) and `data-ulu-*` attributes where behavior is needed.
4. **Init JS + configure:** Call the `*Init()` functions you need and customize Sass tokens with `set()` before outputting CSS.

## Live Example: Modal

Wire up a modal with two declarative initializers and one stylesheet import:

```javascript
import { dialogInit } from "@ulu/frontend";

dialogInit();
```

```javascript
import { modalBuilderInit } from "@ulu/frontend";

modalBuilderInit();
```

```scss
// Output the full stylesheet (or configure tokens with ulu.*-set() first)
@use "@ulu/frontend/scss/stylesheets/full";
```

{% CodePreview %}
<button type="button" class="button button--primary" data-ulu-dialog-trigger="home-demo-modal">
  Open Modal
</button>

<div id="home-demo-modal" data-ulu-modal-builder='{ "title": "Example Modal" }' hidden>
  <p>Built with <code>modalBuilderInit()</code> and controlled by <code>dialogInit()</code> using native <code>&lt;dialog&gt;</code>.</p>
  <button type="button" class="button" data-ulu-dialog-close>Close</button>
</div>
{% endCodePreview %}

## Why It's Different

- **Opt-in JS & CSS:** Nothing is output until you include it. Use CSS-only components with zero JavaScript, or drop styling-agnostic `data-ulu-*` behaviors onto your own markup.
- **Sass configuration before output:** Configure colors, type scales, spacing, and component tokens via `set()` mixins before CSS is generated—no specificity battles or override bloat.
- **Small footprint:** Even the full bundle stays tiny at **~19kb CSS** and **~20kb JS** gzipped, and tree-shaking trims it further when used à la carte.

## Explore the Documentation

<ul class="card-grid card-grid--two-columns list-unstyled">
  <li class="card-grid__item">
    <div class="card card--outline" data-ulu-proxy-click>
      <div class="card__body">
        <h3 class="card__title h4">
          <span class="fas fa-book margin-right-small" aria-hidden="true"></span>
          <a href="/guide/" data-ulu-proxy-click-target>Guides</a>
        </h3>
        <p class="type-small no-margin-bottom">Step-by-step setup: Installation, How it works, Config &amp; theming, and Advanced guides.</p>
      </div>
    </div>
  </li>
  <li class="card-grid__item">
    <div class="card card--outline" data-ulu-proxy-click>
      <div class="card__body">
        <h3 class="card__title h4">
          <span class="fas fa-cubes margin-right-small" aria-hidden="true"></span>
          <a href="/components/" data-ulu-proxy-click-target>Components</a>
        </h3>
        <p class="type-small no-margin-bottom">Visual catalog of UI components with live previews, setup snippets, and Sass/JS APIs.</p>
      </div>
    </div>
  </li>
  <li class="card-grid__item">
    <div class="card card--outline" data-ulu-proxy-click>
      <div class="card__body">
        <h3 class="card__title h4">
          <span class="fas fa-layer-group margin-right-small" aria-hidden="true"></span>
          <a href="/foundations/" data-ulu-proxy-click-target>Foundations</a>
        </h3>
        <p class="type-small no-margin-bottom">Typography, Color &amp; themes, Layout, Spacing, Utilities, and Print across Core, Base, and Helpers.</p>
      </div>
    </div>
  </li>
  <li class="card-grid__item">
    <div class="card card--outline" data-ulu-proxy-click>
      <div class="card__body">
        <h3 class="card__title h4">
          <span class="fab fa-js margin-right-small" aria-hidden="true"></span>
          <a href="/javascript/" data-ulu-proxy-click-target>JavaScript</a>
        </h3>
        <p class="type-small no-margin-bottom">Styling-agnostic UI controllers (<code>data-ulu-*</code>), programmatic classes, core events, and utilities.</p>
      </div>
    </div>
  </li>
</ul>
