# Refining the Page Table of Contents (TOC)

Currently, the "Table of Contents" (or anchors menu) for SassDoc and JS API pages is rendered "inline" directly above the main content (via `.page-toc--inline`). Because some pages have many sections, this TOC takes up significant vertical space, forcing users to scroll past a massive list of links before reaching the actual documentation.

Here are three potential layout/UI solutions we can implement to solve this issue. 

## Option 1: Collapsible `<details>` Wrapper (Recommended)
We can wrap the inline TOC in a native HTML `<details>` and `<summary>` element.
- **How it works:** The TOC will be collapsed by default. The user will see a simple "Table of Contents" toggle button. Clicking it expands the TOC.
- **Pros:** Extremely lightweight, requires no JavaScript, natively accessible, and immediately reclaims vertical space.
- **Cons:** Requires a click to see the anchors.

## Option 2: Floating/Sticky Sidebar (Right Side)
We can remove the `.page-toc--inline` behavior and implement a sticky right sidebar for the TOC, even on tabbed pages.
- **How it works:** We adjust the layout of the `api-docs` so that the main content is on the left and the TOC sits on the right, remaining sticky as the user scrolls. 
- **Pros:** The TOC is always accessible and never pushes the content down. It utilizes unused horizontal space on larger screens.
- **Cons:** May constrain the horizontal space available for demos and code blocks. (However, we do have the "Collapse Sidebar" toggle on the left, which might mitigate this).

## Option 3: Dropdown / Popover Menu
We can convert the TOC into a dropdown menu (using our existing `popover` or `details-group` components).
- **How it works:** A button (e.g., "Jump To...") floats in the top right of the content area or sits just below the tabs. Clicking it opens a popover containing the TOC links.
- **Pros:** Keeps the UI very clean and modern.
- **Cons:** Slightly more complex to implement and style within the tabbed structure.
