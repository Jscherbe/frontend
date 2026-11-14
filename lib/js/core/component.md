---
intro: Core ComponentInitializer class that standardizes how UI modules discover, parse JSON options from, and idempotently initialize data-ulu-* DOM elements.
---

## Role in the Architecture

Every declarative UI module in `@ulu/frontend` creates a `ComponentInitializer` instance with a `type` and `baseAttribute` (for example, `new ComponentInitializer({ type: "dialog", baseAttribute: "data-ulu-dialog" })`).

`ComponentInitializer` handles:
1. **Selector & Sub-Attribute Generation:** Generates consistent attribute names (`data-ulu-dialog`, `data-ulu-dialog-trigger`, `data-ulu-dialog-init`) via `.getAttribute(key)` and `.attributeSelector(key)`.
2. **Idempotent Initialization:** Marks initialized elements with `[baseAttribute]-init` so calling `dialogInit()` or dispatching `pageModified` after dynamic DOM updates only initializes newly added elements.
3. **Declarative JSON Config Parsing:** Automatically parses JSON or string values passed on `data-ulu-*='{ ... }'` attributes and hands them to the module's `setup({ element, data, initialize })` callback.

