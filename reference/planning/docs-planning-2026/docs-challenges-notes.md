# Docs Challenges: Why Is This Hard to Explain?

Notes from the 2026 docs planning discussion. Not a decision log yet, this captures the problem so we can keep discussing.

## Background: how we got here

The docs are meant to be as programmatic as possible: in-code API docs (SassDoc/JSDoc), demos with descriptions, and prose where needed. The library's modules are not 1-to-1 between SCSS and JS, which makes documenting them harder.

The first problem was the JS meta information on SCSS pages. The same JS info appeared in three places, each looking different:
1. Header strip: "JS Behavior:" chips (name, `data-ulu-*` attribute, `→ init()`)
2. Per-demo "JS:" pills (name, attributes, export)
3. A bridge list plus an "Architecture: Styling vs. Behavior" prose section

Each chip packed a friendly name, attribute, function and link into one element. That is clear to someone who knows the system and nebulous to a new user ("Behavior" is internal jargon, and nothing says the init is a one-time setup).

The discussion then widened to the whole site: homepage, navigation flow, how the library is documented overall, and how it fits what new users already know. The reference-style structure (matching the API) is useful to the maintainer but harder for new users to see how simple setup is.

## What the user wants the docs to show

- The library solves pain points of larger libraries. Once set up it is very simple: initialize the JS modules you need, add the SCSS components you need, set up markup, then configure.
- Matching the API is valuable for reference use, and the sidebar naming used to teach the module naming (`ulu.component-modal-set()`). We want to keep that.
- No comparison page ("coming from Bootstrap/Tailwind").
- Use Ulu components in the docs wherever they fit, add docs styling as needed.

## Decisions made so far (before the challenge below)

- Docs split components-first: Components is its own section (Explore became the Components landing page, components only). Foundations holds core, base, helpers.
- New URLs: `/components/<category>/<name>/`, `/foundations/{core,base,helpers}/<name>/`, `/reference/` (old `/sass/` index). No redirects needed (new site/version).
- Header: single bar, primary nav (Guides, Components, Foundations, JavaScript) with a secondary row (version/changelog, GitHub, NPM, theme toggle). Mobile uses a toggle button that opens a left modal (modal builder + menu-stack). Visibility uses `.hidden-mobile` / `.hidden-desktop` in the site stylesheet `specific`, named for when hidden.
- Sidebar and mobile nav use the Ulu menu-stack component (config matches the old nav-tree look); nav-tree styles removed.
- Component pages: planned standard Setup block (Styles / Script / Config), "Needs JS: Module" line instead of chips, quieter per-demo pills, JS tab per component.
- Homepage: hero with Get started / Browse components, 4-step "How it works", live modal example (dialog + modal builder init, full stylesheet SCSS, codePreview), icon cards (Font Awesome).
- Audiences: (1) "is this for me?" visitors (homepage, Explore, a component page) and (2) "I'll try it" visitors (Get started, first component). Returning users use the Docs menu and search.
- Full task list lives in `new-docs.todo` (the remaining todos were completed by a different model after quota ran out).


## The core tension

The library is simple to use. The way we describe the setup is:

1. Initialize the JS modules you need
2. Add the SCSS components you need
3. Set up your markup
4. Configure

That description never mentions core, base or helpers. Those are how the library is organized, not what a new user does.

## Why it's hard to explain

The docs try to explain the structure of the library. A tree can only show one grouping, but the system has several independent ones:

1. **Configure vs. output.** Every module can `set()` options and most can output CSS with `styles()`. Core modules only configure.
2. **Cascade layer.** core (config only), base (top of stylesheet), components (middle), helpers (bottom, so they override components). This decides output order. It matters to the library's maintainers, and to a user only when customizing output order or excludes.
3. **Naming prefix.** `base-`, `component-`, `helper-` are the layer names reused as call prefixes (`ulu.<group>-<module>-<action>()`).
4. **Technology.** SCSS and JS modules are not 1-to-1.
5. **Topic or thing.** Users think "typography" or "modal", not "layer 2".

The old site made layers the main navigation, which worked while everything lived under one Sass section. Each fix to one grouping (JS vs. Sass, then components vs. foundations) broke the alignment of another.

### Example: typography

One topic, three layers:
- Settings: core `typography` (`ulu.typography-set()`)
- Headline and element classes: `base-typography`
- `.type-large` and friends: `helper-typography`

A user thinks of this as one thing, but the layer navigation spreads it over three sections.

### What broke when components moved out

Components used to be the middle layer in the same Sass section as core, base and helpers. After splitting them into their own section, pages that explain the layer stack (for example "why Base vs. Helpers exist in the cascade") describe a stack with the middle layer missing.

## Constraint

The SCSS API structure (core, base, components, helpers, with core modules holding the shared settings other modules use) is settled and stays as is. Existing projects already use it. Only the docs need to adjust.

## Directions discussed so far

### A. Layers become information, not structure
- Document the four layers once (guide page, one diagram: core, base, components, helpers) and show a layer tag on each module page (prefix plus where it outputs).
- Foundations becomes topic-first (typography, color, layout, spacing, ...), each topic page showing settings, classes and output together.
- Layer detail (output order, excludes) becomes an advanced topic.

### B. Organize by what the user does with it (idea)
A tree can only show one grouping, so pick the user's axis and show the others as tags:
- Things with classes you put in markup: components, plus the typography/layout/spacing classes from base and helpers
- Things you configure: core settings (color, typography, breakpoints, themes)
- Behavior you initialize: JS modules

A topic page (Typography) would show settings, classes and output call together, whichever layer they come from. The simple shared idea for every module: "configure with `set()`, output with `styles()`, add the classes to markup".

### Other alternatives considered and ruled out (so far)
- Back to one "Sass" section including components: layers line up again, but undoes the components-first decision.
- A Components entry inside the Foundations sidebar: keeps the model complete but muddles what each section is for.

## Open questions

1. Is the main audience goal "get started quickly" with layers hidden, or should layers be a first-class concept for people who customize?
2. Are we comfortable with docs that group by topic and mention layers only as tags and in an advanced guide?
3. Where do core-only modules (breakpoint, cssvar, selector, utils) fit in a topic-first layout?
4. Should the main split be components vs. everything else (as now), or should topics like typography and layout sit next to components as peers?
5. Is anything lost if layers become a tag? Users who re-order or exclude output (`base-set-excludes`, includes) need the layer concept; is that an advanced-guide topic?
6. Can the sidebar keep teaching the naming convention (prefix tags, full function names on pages, search by full name) without layers being the main structure?
