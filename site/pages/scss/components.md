---
title: Components
weight: 30
layout: default
templateEngineOverride: njk,md
intro: Self-contained UI component styles emitted in the middle of the stylesheet (after Base and before Helpers).
---

<div class="margin-bottom-large">
  <a href="/showcase/" class="button button--primary">
    <span class="button__icon fas fa-th-large" aria-hidden="true"></span>
    <span>Browse Visual Showcase</span>
  </a>
</div>

Output all component styles at once via the pre-built stylesheet (or `ulu.component-styles()`), or emit individual components such as `@include ulu.component-card-styles()`:

```scss
@use "@ulu/frontend/scss/stylesheets/component-styles";
```

## Controlling Included Components

By default, `component-styles` (and `ulu.component-styles()`) outputs every component. Narrow output in your configuration before emitting styles:

```scss
// Exclude unused components
@include ulu.component-set-excludes(("flipcard", "flipcard-grid", "scroll-slider"));

// Or specify an explicit allowlist
@include ulu.component-set-includes(("button", "card", "modal", "tabs"));
```

## Component Categories

{% for sec in exploreCatalog %}{% if sec.layer == "Components" %}
### {{ sec.title }}

{{ sec.description | safe }}

<ul class="unordered-list">
  {% for item in sec.items %}
    <li>
      <a href="{{ item.url }}"><strong>{{ item.title }}</strong></a>
      <code>{{ item.prefix }}</code>
      {% if item.jsBadgeLabel %}<span class="tag tag--small tag--subtle margin-left-small">{{ item.jsBadgeLabel }}</span>{% endif %}
      {% if item.description %} &mdash; <span class="type-small type-light">{{ item.description | safe }}</span>{% endif %}
    </li>
  {% endfor %}
</ul>
{% endif %}{% endfor %}

