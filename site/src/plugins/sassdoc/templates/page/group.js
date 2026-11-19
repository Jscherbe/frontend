import {
  getScssPageContext,
  renderDemoItem,
  renderDemoJumpNav,
  renderScssBehaviorBridge,
  renderScssHeaderChips
} from "../../../../utils/doc-graph.js";

export default ({ title, info, groupName, group, options }, markup) => {
  const { demos, prose, relatedJs } = getScssPageContext(groupName, group, options);
  const rawDesc = prose?.frontmatter?.intro || info?.groupDescriptions?.[groupName] || "";
  const groupDescription = rawDesc.replace(/`([^`]+)`/g, "<code>$1</code>").trim();
  const headerChips = renderScssHeaderChips(relatedJs).trim();
  const bridgeMarkup = renderScssBehaviorBridge(relatedJs).trim();
  const proseContent = prose?.content || "";

  const tabs = [];

  if (demos.length > 0) {
    const demosMarkup = demos
      .map(d => renderDemoItem(d, title || groupName, { showJsBadges: true }).trim())
      .join("\n");
    const jumpNav = renderDemoJumpNav(demos).trim();

    tabs.push({
      id: `tab-${ groupName }-demos`,
      panelId: `panel-${ groupName }-demos`,
      label: "Demos",
      panelClass: "api-docs__tabpanel--demos",
      content: [
        jumpNav,
        `<div class="api-docs__demos">`,
        demosMarkup,
        `</div>`
      ].filter(Boolean).join("\n")
    });
  }

  if (proseContent) {
    tabs.push({
      id: `tab-${ groupName }-overview`,
      panelId: `panel-${ groupName }-overview`,
      label: "Overview",
      panelClass: "api-docs__tabpanel--overview",
      content: [
        `<div class="api-docs__overview container-small-fit">`,
        bridgeMarkup,
        `<div class="api-docs__prose wysiwyg">`,
        `{% renderTemplate "md" %}`,
        proseContent,
        `{% endrenderTemplate %}`,
        `</div>`,
        `</div>`
      ].filter(Boolean).join("\n")
    });
  }

  if (tabs.length > 0) {
    tabs.push({
      id: `tab-${ groupName }-api`,
      panelId: `panel-${ groupName }-api`,
      label: "SCSS API",
      panelClass: "api-docs__tabpanel--api",
      content: [
        `<div class="api-docs__content wysiwyg container-small-fit">`,
        `{% renderTemplate "md" %}`,
        markup,
        `{% endrenderTemplate %}`,
        `</div>`
      ].join("\n")
    });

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
      headerChips,
      `</div>`,
      `</div>`,
      `<div class="api-docs__tabs-bar">`,
      `<div class="container-small-fit">`,
      `<div class="tabs__tablist" role="tablist" data-ulu-tablist='{ "openByUrlHash": true }'>`,
      tabButtonsHtml,
      `</div>`,
      `</div>`,
      `</div>`,
      tabPanelsHtml,
      `</div>`
    ].filter(Boolean).join("\n");
  }

  return [
    `<div class="api-docs" data-docs-toc-context>`,
    `<div class="page__content-header">`,
    `<div class="container-small-fit page__header-band">`,
    `<h1 class="page__title h1 no-margin-top">${ title }</h1>`,
    groupDescription ? `<div class="api-docs__lead type-large type-light">${ groupDescription }</div>` : "",
    headerChips,
    `</div>`,
    `</div>`,
    `<div class="page__body-content container-small-fit">`,
    bridgeMarkup,
    `<div class="api-docs__content wysiwyg">`,
    `{% renderTemplate "md" %}`,
    markup,
    `{% endrenderTemplate %}`,
    `</div>`,
    `</div>`,
    `</div>`
  ].filter(Boolean).join("\n");
};
