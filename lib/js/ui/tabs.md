---
intro: Declarative initializer for [data-ulu-tablist] elements that instantiates TabManager instances and normalizes ARIA tab and tabpanel attributes.
relatedScss:
  - tabs
---

## Overview

Calling `tabsInit()` scans the document (and listens for `pageModified` events) for `[data-ulu-tablist]` containers, normalizes legacy `aria-labelledby` / `aria-controls` panel links, and creates a [`TabManager`](/javascript/ui/tab-manager/) instance for each tablist.

Pass options as JSON in `data-ulu-tablist='{ "equalHeights": true, "vertical": true, "openByUrlHash": true }'`.

