---
title: Foundations
weight: 10
iconClass: fas fa-layer-group
layout: default
intro: The building blocks every component sits on—typography, color, layout, spacing, utilities, and print. Configure them once and everything else inherits.
---

<h2 id="topics">Topics</h2>

<ul class="card-grid card-grid--two-columns list-unstyled">
  <li class="card-grid__item">
    <div class="card card--outline" data-ulu-proxy-click>
      <div class="card__body">
        <h3 class="card__title h4">
          <span class="fas fa-font margin-right-small" aria-hidden="true"></span>
          <a href="/foundations/typography/" data-ulu-proxy-click-target>Typography</a>
        </h3>
        <p class="type-small no-margin-bottom">Font families, responsive type scale, headings (<code>.h1</code>–<code>.h6</code>), and size helpers (<code>.type-*</code>).</p>
      </div>
    </div>
  </li>
  <li class="card-grid__item">
    <div class="card card--outline" data-ulu-proxy-click>
      <div class="card__body">
        <h3 class="card__title h4">
          <span class="fas fa-palette margin-right-small" aria-hidden="true"></span>
          <a href="/foundations/color-themes/" data-ulu-proxy-click-target>Color &amp; Themes</a>
        </h3>
        <p class="type-small no-margin-bottom">Palette tokens, semantic colors, light/dark CSS custom property themes, and color helpers.</p>
      </div>
    </div>
  </li>
  <li class="card-grid__item">
    <div class="card card--outline" data-ulu-proxy-click>
      <div class="card__body">
        <h3 class="card__title h4">
          <span class="fas fa-table-columns margin-right-small" aria-hidden="true"></span>
          <a href="/foundations/layout-containers/" data-ulu-proxy-click-target>Layout &amp; Containers</a>
        </h3>
        <p class="type-small no-margin-bottom">Containers, max-width constraints, z-index layers, and flex layout helpers.</p>
      </div>
    </div>
  </li>
  <li class="card-grid__item">
    <div class="card card--outline" data-ulu-proxy-click>
      <div class="card__body">
        <h3 class="card__title h4">
          <span class="fas fa-ruler-combined margin-right-small" aria-hidden="true"></span>
          <a href="/foundations/spacing-units/" data-ulu-proxy-click-target>Spacing &amp; Units</a>
        </h3>
        <p class="type-small no-margin-bottom">Named spacing scale (<code>small</code>, <code>medium</code>, <code>large</code>) and margin/padding helper classes.</p>
      </div>
    </div>
  </li>
  <li class="card-grid__item">
    <div class="card card--outline" data-ulu-proxy-click>
      <div class="card__body">
        <h3 class="card__title h4">
          <span class="fas fa-sliders margin-right-small" aria-hidden="true"></span>
          <a href="/foundations/display-utilities/" data-ulu-proxy-click-target>Display &amp; Utilities</a>
        </h3>
        <p class="type-small no-margin-bottom">Default HTML elements, shared design tokens, visibility classes, and single-purpose utilities.</p>
      </div>
    </div>
  </li>
  <li class="card-grid__item">
    <div class="card card--outline" data-ulu-proxy-click>
      <div class="card__body">
        <h3 class="card__title h4">
          <span class="fas fa-print margin-right-small" aria-hidden="true"></span>
          <a href="/foundations/print/" data-ulu-proxy-click-target>Print</a>
        </h3>
        <p class="type-small no-margin-bottom">Base print resets, <code>.no-print</code> / <code>.print-only</code> utilities, and JS print helpers.</p>
      </div>
    </div>
  </li>
  <li class="card-grid__item">
    <div class="card card--outline" data-ulu-proxy-click>
      <div class="card__body">
        <h3 class="card__title h4">
          <span class="fas fa-gear margin-right-small" aria-hidden="true"></span>
          <a href="/foundations/configuration-reset/" data-ulu-proxy-click-target>Configuration &amp; Reset</a>
        </h3>
        <p class="type-small no-margin-bottom">Breakpoints, CSS custom properties, selectors, normalize, <code>:root</code> tokens, and keyframes.</p>
      </div>
    </div>
  </li>
</ul>

<h2 id="layers">How the Layers Work</h2>

<p>Foundations are split into three cascade layers. Configure a topic once in <strong>Config (Core)</strong> and both <strong>Base</strong> styles and <strong>Helper</strong> classes inherit your settings:</p>

<div class="panel margin-bottom-medium">
  <div class="panel__row">
    <div class="rail rail--justified">
      <div class="rail__item"><strong>1. Config (Core)</strong> <span class="tag tag--small tag--subtle api-docs__prefix-tag"><code>ulu.*</code></span></div>
      <div class="rail__item type-small type-light">No CSS output — tokens, functions &amp; mixins</div>
    </div>
  </div>
  <div class="panel__row">
    <div class="rail rail--justified">
      <div class="rail__item"><strong>2. Base</strong> <span class="tag tag--small tag--subtle api-docs__prefix-tag"><code>base-</code></span></div>
      <div class="rail__item type-small type-light">Top of stylesheet — resets, elements, headings &amp; containers</div>
    </div>
  </div>
  <div class="panel__row">
    <div class="rail rail--justified">
      <div class="rail__item"><strong>3. Helpers</strong> <span class="tag tag--small tag--subtle api-docs__prefix-tag"><code>helper-</code></span></div>
      <div class="rail__item type-small type-light">Bottom of stylesheet — utility overrides emitted after components</div>
    </div>
  </div>
</div>

<p class="type-small type-light">
  Browse by layer directly: <a href="/foundations/core/">Core</a> · <a href="/foundations/base/">Base</a> · <a href="/foundations/helpers/">Helpers</a> — or see every module by prefix in the <a href="/reference/">Reference</a>.
</p>
