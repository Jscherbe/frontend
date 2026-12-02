---
intro: Flexible content container supporting vertical and horizontal layouts, media headers, footers, and full-card click targets.
optionalJs:
  - proxy-click
---

## Clickable Cards & Accessibility

To make an entire `.card` clickable without wrapping the whole `<article>` in an `<a>` tag (which degrades screen-reader announcements by reading the entire card body as a single link label), place a standard link inside `.card__title` (`<a class="card__title-link" data-ulu-proxy-click-source>`) and attach `data-ulu-proxy-click` to the `<article class="card">`.

Initializing [`proxy-click`](/javascript/ui/proxy-click/) (`proxyClickInit()`) routes pointer clicks anywhere on the card container to the primary link while preserving native text selection and keyboard focus.

