# Theme Updates

This is post updating to colocated demo system.

## Objectives

1. Adjust the header/menu of the site. Instead have a .header (the top horizontal bar)
  - The bar will will have [Logo -------- Guides | Docs]
  - The bar will also have a utility menu after the main menu with small link that has the current version number (which will link to changelog page in site, followed by icon only links to github and npm)
2. The sidebar menu will only list the current section's child pages
3. The docs section will be where we put the generated API pages
  - The "docs" section will contain the following top level pages: Core, Base, Components, Helpers, Javascript API
  - The Components section will have the categories as labels instead of collapsibles
  - The sassdoc pages in this section will have tabs:
    - [Demo | Sass | JS --- Jump ▼]
    - The table of contents ("jump") menu should go within a popover and on the docs pages it should live in the same row as the tabs (so that the tabs can be sticky and include this popover) if that is too difficult we could consider a floating action button to jump to. On basic pages it will look like the tabs sticky header but it will be just that popover button.
    - The "JS" tab will be a new type of documentation we will setup per component that needs it for example _modal.scss will have _modal.js.md with descriptions/mini guide about how to hook up the javascript for the specific component (we can do this later but we shouldn't forget)
4. A new footer will be added with copyright and links (Changelog, Github, NPM)

