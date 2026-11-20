---
title: Javascript API
intro: Most interactive features in @ulu/frontend work out of the box with a single init() call and declarative HTML data attributes—no manual class instantiation required.
weight: 30
iconClass: fab fa-js
layout: default
templateEngineOverride: njk,md
---

All JavaScript modules are exported from a single, tree-shakeable entry point (`@ulu/frontend`). In day-to-day application code, **you rarely need to instantiate classes or touch core internals**—you simply initialize the behaviors your project uses and author standard HTML with `data-ulu-*` attributes.

```javascript
import {
  dialogInit,
  modalBuilderInit,
  popoverInit,
  tabsInit,
  tooltipInit
} from "@ulu/frontend";

// Call once on startup (automatically re-binds when "pageModified" fires)
modalBuilderInit();
dialogInit();
popoverInit();
tabsInit();
tooltipInit();
```

<div class="js-tier-grid">
  <div class="panel panel--docs-card js-tier-card js-tier-card--featured">
    <div class="panel__row panel__row--header">
      <div class="rail rail--justified js-catalog-card__rail">
        <div class="rail__item"><strong>1. Declarative UI</strong></div>
        <div class="rail__item"><span class="tag tag--accent tag--small">95% of Usage</span></div>
      </div>
    </div>
    <div class="panel__row">
      <p class="type-small no-margin-top">Import <code>&lt;module&gt;Init()</code>, call it once, and configure components directly in HTML via <code>data-ulu-*</code> attributes.</p>
      <a href="#declarative-cheat-sheet" class="button button--small">View Cheat Sheet &darr;</a>
    </div>
  </div>

  <div class="panel panel--docs-card js-tier-card">
    <div class="panel__row panel__row--header">
      <div class="rail rail--justified js-catalog-card__rail">
        <div class="rail__item"><strong>2. Programmatic UI</strong></div>
        <div class="rail__item"><span class="tag tag--subtle tag--small">Custom Widgets</span></div>
      </div>
    </div>
    <div class="panel__row">
      <p class="type-small no-margin-top">Underlying classes (<code>Collapsible</code>, <code>TabManager</code>, <code>OverflowScroller</code>, <code>Resizer</code>, <code>BreakpointManager</code>) when building custom JavaScript workflows.</p>
      <a href="#programmatic-classes" class="button button--outline button--small">Browse Classes &darr;</a>
    </div>
  </div>

  <div class="panel panel--docs-card js-tier-card">
    <div class="panel__row panel__row--header">
      <div class="rail rail--justified js-catalog-card__rail">
        <div class="rail__item"><strong>3. Core &amp; Utilities</strong></div>
        <div class="rail__item"><span class="tag tag--subtle tag--small">Config &amp; Internals</span></div>
      </div>
    </div>
    <div class="panel__row">
      <p class="type-small no-margin-top">Global settings (<code>updateSettings</code>), dynamic DOM lifecycle events (<code>dispatchCoreEvent("pageModified")</code>), and internal helpers.</p>
      <a href="#core-and-utilities" class="button button--outline button--small">Core &amp; Utils &darr;</a>
    </div>
  </div>
</div>

<div class="rail rail--justified rail--rule margin-top-large">
  <div class="rail__item">
    <h2 class="h2 no-margin" id="declarative-cheat-sheet">Declarative UI Cheat Sheet (<code>init()</code>)</h2>
  </div>
  <div class="rail__item">
    <span class="tag tag--accent"><span class="fas fa-bolt" aria-hidden="true"></span> {{ jsCatalog.declarativeUi.length }} Ready-to-Use Behaviors</span>
  </div>
</div>

<p>These modules scan the document for their corresponding HTML attributes and automatically re-bind whenever new markup is injected and <code>dispatchCoreEvent("pageModified", container)</code> is fired. Pass per-element configuration as JSON inside the data attribute (e.g., <code>data-ulu-tablist='{ "equalHeights": true }'</code>).</p>

<div class="table-scroller margin-bottom-large">
  <table class="data-table data-table--striped">
    <thead>
      <tr>
        <th>Module</th>
        <th>1-Line Setup</th>
        <th>HTML Attribute(s)</th>
        <th>Paired SCSS</th>
        <th>Summary</th>
      </tr>
    </thead>
    <tbody>
      {% for mod in jsCatalog.declarativeUi %}
        <tr>
          <td>
            <a href="{{ mod.url }}"><strong>{{ mod.title }}</strong></a>
          </td>
          <td>
            <code>{{ mod.initExport }}()</code>
          </td>
          <td>
            {% if mod.knownAttributes.length > 0 %}
              {% for attr in mod.knownAttributes.slice(0, 3) %}
                <code>{{ attr }}</code>{% if not loop.last %}, {% endif %}
              {% endfor %}
            {% else %}
              <span class="type-tertiary">Document-level</span>
            {% endif %}
          </td>
          <td>
            {% if mod.usedInScss.length > 0 %}
              {% for s in mod.usedInScss %}
                <a href="{{ s.url }}">{{ s.title }}</a>{% if not loop.last %}, {% endif %}
              {% endfor %}
            {% else %}
              <span class="type-tertiary">Any / Agnostic</span>
            {% endif %}
          </td>
          <td>{{ mod.formattedDesc | safe }}</td>
        </tr>
      {% endfor %}
    </tbody>
  </table>
</div>

<div class="rail rail--justified rail--rule margin-top-large">
  <div class="rail__item">
    <h2 class="h2 no-margin" id="programmatic-classes">Programmatic Classes &amp; Low-Level Engines</h2>
  </div>
  <div class="rail__item">
    <span class="tag tag--subtle"><span class="fas fa-cube" aria-hidden="true"></span> {{ jsCatalog.programmaticUi.length }} Classes &bull; Advanced Usage</span>
  </div>
</div>

<p>These classes power the declarative initializers behind the scenes (for example, <code>Collapsible</code> powers <code>Popover</code>, <code>TabManager</code> powers <code>tabsInit()</code>, and <code>OverflowScroller</code> powers <code>scrollSliderInit()</code>). You only need to import them directly when building custom components or controlling instances in JavaScript.</p>

<div class="js-catalog-grid">
  {% for mod in jsCatalog.programmaticUi %}
    <div class="panel panel--docs-card js-catalog-card">
      <div class="panel__row panel__row--header">
        <div class="rail rail--justified js-catalog-card__rail">
          <div class="rail__item"><a href="{{ mod.url }}" class="js-catalog-card__title-link"><strong>{{ mod.title }}</strong></a></div>
          <div class="rail__item"><code>{{ mod.primaryExport }}</code></div>
        </div>
      </div>
      <div class="panel__row">
        <p class="type-small no-margin">{{ mod.formattedDesc | safe }}</p>
      </div>
    </div>
  {% endfor %}
</div>

<div class="rail rail--justified rail--rule margin-top-large">
  <div class="rail__item">
    <h2 class="h2 no-margin" id="core-and-utilities">Core System &amp; Internal Utilities</h2>
  </div>
  <div class="rail__item">
    <a href="/guide/javascript-system/" class="button button--outline button--small">Read JavaScript System Guide &rarr;</a>
  </div>
</div>

<p>Most applications only interact with <strong><a href="/javascript/core/settings/">Settings</a></strong> (<code>updateSettings()</code>) to customize global icon classes and <strong><a href="/javascript/core/events/">Events</a></strong> (<code>dispatchCoreEvent("pageModified")</code>) after dynamic DOM updates. The remaining <strong><a href="/javascript/core/">Core</a></strong> and <strong><a href="/javascript/utils/">Utils</a></strong> modules are documented as a complete reference for library maintainers and custom plugin authors.</p>

<details class="accordion margin-top-large">
  <summary class="accordion__summary">
    <span>Complete Package Exports Reference (All <code>@ulu/frontend</code> Exports)</span>
    <span class="accordion__icon css-icon css-icon--angle-right-to-down" aria-hidden="true"></span>
  </summary>
  <div class="accordion__content export-map">
    {% renderFile "./lib/js/exports.md" %}
  </div>
</details>

<style>
  .export-map {
    h1 {
      display: none;
    }
  }
</style>
