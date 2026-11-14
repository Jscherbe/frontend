---
intro: Creates, caches, and opens modals dynamically via JavaScript or [data-ulu-programmatic-modal-trigger] attributes without requiring pre-rendered modal markup in the DOM.
relatedScss:
  - modal
---

## Overview

`ProgrammaticModalManager` builds on [`modal-builder`](/javascript/ui/modal-builder/) and [`dialog`](/javascript/ui/dialog/) to generate and open `<dialog class="modal">` instances on demand from JavaScript configuration objects or `[data-ulu-programmatic-modal-trigger]` elements, caching generated dialogs by ID so repeated triggers reuse the existing instance.

