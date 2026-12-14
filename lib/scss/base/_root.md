---
intro: Declares global :root CSS custom properties (--ulu-*) for sticky header offsets, fullscreen viewport heights, layout widths, breakpoint syncing, and custom site tokens.
---

## Overview

The `base/root` module (`ulu.base-root-styles()`) declares core `:root` CSS custom properties required by `@ulu/frontend` layouts and JavaScript modules, and sets `scroll-padding-top: var(--ulu-sticky-offset-top)` on `<html>` so anchor jumps automatically clear sticky headers:

| Custom Property | Default Formula / Value | Purpose |
| :--- | :--- | :--- |
| `--ulu-header-height` | `0px` | Physical height of your site's fixed/sticky header (configure via `ulu.base-root-set()`). |
| `--ulu-sticky-margin` | `0px` | Breathing room below the sticky header when elements stick or scroll into view. |
| `--ulu-sticky-offset-top` | `calc(var(--ulu-header-height) + var(--ulu-sticky-margin))` | Total top offset used by `scroll-padding-top` and sticky UI regions. |
| `--ulu-sticky-offset-bottom` | `0px` | Bottom offset for sticky positioning (useful for fixed footers or mobile bars). |
| `--ulu-fullscreen-height` | `calc(100dvh - var(--ulu-header-height))` | Visible viewport height below the header. |
| `--ulu-fullscreen-height-sticky` | `calc(100dvh - var(--ulu-sticky-offset-top) - var(--ulu-sticky-offset-bottom))` | Safe scrollable viewport height between all sticky layout boundaries. |
| `--ulu-scrollbar-width` | `0px` (updated at runtime) | Populated by [`scrollbars`](/javascript/ui/scrollbars/) JS helper to prevent layout shift when locking scroll. |
| `--ulu-breakpoint` | Active breakpoint name | Synced at runtime with [`programmatic-breakpoints`](/javascript/ui/programmatic-breakpoints/). |
| `--ulu-width-*` / `--ulu-max-width-*` | From `layout.$widths` / `layout.$max-widths` | Used by [`.width-*` and `.max-width-*`](/scss/helpers/layout/) helper classes. |

