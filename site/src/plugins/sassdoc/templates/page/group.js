import {
  getScssPageContext,
  renderDemoItem,
  renderDemoJumpNav,
  renderJumpPopover,
  renderScssHeaderMeta,
  renderScssJsTab,
  renderScssSetupBlock
} from "../../../../utils/doc-graph.js";

export default ({ title, info, groupName, group, options }, markup) => {
  const {
    demos,
    prose,
    jsProse,
    relatedJs,
    scssMeta,
    prefixInfo,
    hasSetMixin,
    hasStylesMixin
  } = getScssPageContext(groupName, group, options);

  const rawDesc = prose?.frontmatter?.intro || info?.groupDescriptions?.[groupName] || "";
  const groupDescription = rawDesc.replace(/`([^`]+)`/g, "<code>$1</code>").trim();
  const headerMeta = renderScssHeaderMeta(scssMeta, prefixInfo, relatedJs).trim();
  const proseContent = prose?.content || "";
  const jumpPopover = renderJumpPopover();

  // Primary page JS module(s): only show per-demo JS pills when a demo needs a different module
  const defaultJsNames = relatedJs.length > 0 ? [relatedJs[0].name] : [];

  const tabs = [];

  if (demos.length > 0) {
    const demosMarkup = demos
      .map(d => renderDemoItem(d, title || groupName, {
        showJsBadges: true,
        defaultJsNames
      }).trim())
      .join("\n");
    const jumpNav = renderDemoJumpNav(demos).trim();

    tabs.push({
      id: `tab-${ groupName }-demo`,
      panelId: `panel-${ groupName }-demo`,
      label: "Demo",
      panelClass: "api-docs__tabpanel--demos",
      content: [
        jumpNav,
        `<div class="api-docs__demos">`,
        demosMarkup,
        `</div>`
      ].filter(Boolean).join("\n")
    });
  }

  // Standard Setup tab (Styles / Script / Config + optional colocated prose)
  const setupBlock = renderScssSetupBlock({
    groupName,
    scssMeta,
    prefixInfo,
    relatedJs,
    hasSetMixin,
    hasStylesMixin
  });

  tabs.push({
    id: `tab-${ groupName }-setup`,
    panelId: `panel-${ groupName }-setup`,
    label: "Setup",
    panelClass: "api-docs__tabpanel--overview",
    content: [
      `<div class="api-docs__overview container-small-fit">`,
      setupBlock,
      proseContent ? [
        `<div class="api-docs__prose wysiwyg margin-top-large">`,
        `{% renderTemplate "md" %}`,
        proseContent,
        `{% endrenderTemplate %}`,
        `</div>`
      ].join("\n") : "",
      `</div>`
    ].filter(Boolean).join("\n")
  });

  // Sass API tab (with link to Module naming guide)
  tabs.push({
    id: `tab-${ groupName }-api`,
    panelId: `panel-${ groupName }-api`,
    label: "Sass API",
    panelClass: "api-docs__tabpanel--api",
    content: [
      `<div class="api-docs__content wysiwyg container-small-fit">`,
      `<p class="type-small type-light api-docs__naming-hint" data-toc-exclude>Names use the <code>@use "@ulu/frontend/scss" as ulu</code> hub prefix (<code>${ prefixInfo.fullPrefix }-*</code>). See <a href="/guide/theming/#module-naming">Module naming</a> for details.</p>`,
      `{% renderTemplate "md" %}`,
      markup,
      `{% endrenderTemplate %}`,
      `</div>`
    ].join("\n")
  });

  // JS API tab (only shown when relevant — hidden for CSS-only components)
  if (relatedJs.length > 0 || jsProse?.content) {
    tabs.push({
      id: `tab-${ groupName }-js`,
      panelId: `panel-${ groupName }-js`,
      label: "JS API",
      panelClass: "api-docs__tabpanel--js",
      content: renderScssJsTab(relatedJs, jsProse)
    });
  }

  const tabButtonsHtml = tabs.map((t, idx) =>
    `<button class="tabs__tab" role="tab" id="${ t.id }" aria-selected="${ idx === 0 ? "true" : "false" }" aria-controls="${ t.panelId }">${ t.label }</button>`
  ).join("\n");

  const tabPanelsHtml = tabs.map((t, idx) => [
    `<div role="tabpanel" id="${ t.panelId }" class="tabs__tabpanel api-docs__tabpanel ${ t.panelClass }" data-docs-toc-context aria-labelledby="${ t.id }"${ idx === 0 ? "" : " hidden" }>`,
    t.content,
    `</div>`
  ].join("\n")).join("\n");

  return [
    `<div class="api-docs tabs tabs--full-width">`,
    `<div class="page__content-header page__content-header--has-tabs">`,
    `<div class="container-small-fit page__header-band">`,
    `<h1 class="page__title h1 no-margin-top">${ title }</h1>`,
    groupDescription ? `<div class="api-docs__lead type-large type-light">${ groupDescription }</div>` : "",
    headerMeta,
    `</div>`,
    `</div>`,
    `<div class="api-docs__tabs-bar">`,
    `<div class="container-small-fit api-docs__tabs-bar-inner">`,
    `<div class="tabs__tablist" role="tablist" data-ulu-tablist='{ "openByUrlHash": true }'>`,
    tabButtonsHtml,
    `</div>`,
    jumpPopover,
    `</div>`,
    `</div>`,
    tabPanelsHtml,
    `</div>`
  ].filter(Boolean).join("\n");
};
