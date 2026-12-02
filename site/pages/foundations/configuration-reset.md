---
title: Configuration & Reset
weight: 40
iconClass: fas fa-gear
layout: default
intro: Core-only system modules (breakpoints, CSS custom properties, selectors, paths, utils) and foundational base reset/root modules (normalize, :root, keyframes).
---

## Setup

```scss
@use "@ulu/frontend/scss" as ulu;

// Configuration (Core) — configure breakpoints, custom property prefixes, and selectors
@include ulu.breakpoint-set((
  "medium": 48em,
  "large": 64em
));
@include ulu.cssvar-set((
  "prefix": "ulu"
));

// Reset & root (Base) — emit normalize, :root custom properties, and shared keyframes
@include ulu.base-normalize-styles();
@include ulu.base-root-styles();
@include ulu.base-keyframes-styles();
```

## Breakpoint Management System

Define named responsive breakpoints once in [`breakpoint`](/foundations/core/breakpoint/) and share them across both SCSS and JavaScript:

- **Below, Above, or Between Breakpoints:** Author media queries using `ulu.breakpoint-min("medium")`, `ulu.breakpoint-max("medium")`, or `ulu.breakpoint-between("small", "large")`.
- **CSS-to-JS Synchronization:** Export your SCSS breakpoints via custom properties in [`base/root`](/foundations/base/root/) and consume them in JavaScript with the [`breakpoints`](/javascript/ui/breakpoints/) UI module to react to breakpoint crosses dynamically.

## Configuration Modules (Core-Only)

These modules provide functions, mixins, and shared registries without outputting CSS on their own:

- [`breakpoint`](/foundations/core/breakpoint/) (`ulu.breakpoint-*`) — named responsive breakpoints and media query mixins.
- [`cssvar`](/foundations/core/cssvar/) (`ulu.cssvar-*`) — CSS custom property naming, declaration, and `var()` helpers.
- [`selector`](/foundations/core/selector/) (`ulu.selector-*`) — centralized selector registry so class names can be customized globally.
- [`path`](/foundations/core/path/) (`ulu.path-*`) — shared asset path helper.
- [`utils`](/foundations/core/utils/) (`ulu.utils-*`) — internal Sass map, list, math, and string utilities.

## Reset & Root Modules (Base)

Foundational top-of-stylesheet modules emitted before components:

- [`base/normalize`](/foundations/base/normalize/) (`ulu.base-normalize-*`) — CSS normalization and box-sizing reset.
- [`base/root`](/foundations/base/root/) (`ulu.base-root-*`) — `:root` CSS custom properties (including exported breakpoint values).
- [`base/keyframes`](/foundations/base/keyframes/) (`ulu.base-keyframes-*`) — shared `@keyframes` animations used by components.

