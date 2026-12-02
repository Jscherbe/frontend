---
intro: Component-level wrapper styling and responsive layout system for HTML forms, fieldsets, validation states, and custom radio/checkbox controls.
---

## Overview

While the core [`form`](/foundations/core/form/) module defines low-level mixins and input resets, `form-theme` outputs the `.form-theme` class hierarchy used to structure complete forms:

- **Field Wrappers (`.form-theme__item`):** Wraps each label, input, description (`.form-theme__description`), and validation message (`.form-theme__message`) with consistent vertical spacing. Use type modifiers like `.form-theme__item--text`, `.form-theme__item--select`, `.form-theme__item--checkbox`, and `.form-theme__item--radio`.
- **Custom Checkboxes & Radios (`.form-theme--custom-checks`):** Replaces browser-default checkboxes and radios with themeable custom indicators while keeping native `<input>` accessibility.
- **Validation & States:** Supports `.is-error` / `.is-valid` state classes and required field indicators (`.form-theme__required-char`).

