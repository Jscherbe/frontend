---
intro: Core utilities for declaring, prefixing, and consuming CSS custom properties (--ulu-*) with optional fallback values across modules and themes.
---

## Overview

`cssvar` standardizes how CSS custom properties are named (prefixed with `--ulu-` by default), declared (`ulu.cssvar-declare()`), and referenced (`ulu.cssvar-use()`). This ensures consistent prefixing across the library and allows the [`themes`](/foundations/core/themes/) system and runtime JavaScript utilities to inspect or override design tokens predictably.

