---
title: Advanced
weight: 40
hideIndexInMenu: true
since: "0.0.1"
---
Advanced guides for extending the library, developing custom components, supporting legacy environments, and integrating AI agent tooling.

- [Creating SCSS Modules](/guide/advanced/creating-scss-modules/): Standards for building new configurable SCSS modules.
- [Creating JS Components](/guide/advanced/creating-js-components/): How to use `ComponentInitializer` to build standard-compliant JS widgets.
- [Developing Dependent Libraries](/guide/advanced/developing-libraries/): Best practices for packages that depend on `@ulu/frontend`.
- [Legacy & UMD Usage](/guide/advanced/legacy-umd/): Using the UMD bundle for legacy environments.

## AI Agent Support (`@ulu/mcp`)

During build, the documentation graph compiles into structured Model Context Protocol (MCP) provider data (`dist/mcp-data.json`), giving AI coding assistants direct access to module overviews, HTML demo snippets, required `data-ulu-*` attributes, and full SassDoc/JSDoc API signatures without scanning the entire repository.
