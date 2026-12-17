import path from "path";
import {
  getScssPageContext,
  renderDemoItem,
  renderInlineMarkdown,
  renderJumpPopover,
  renderScssHeaderMeta,
  renderScssJsTab,
  renderScssSetupBlock
} from "../../../../utils/doc-graph.js";
import { parseScssPosterMeta } from "../../../../utils/module-status.js";

export default ({ title, info, groupName, group, options }, markup) => {
  const {
    demos,
    prose,
    jsProse,
    relatedJs,
    relatedLayers,
    scssMeta,
    prefixInfo,
    hasSetMixin,
    hasStylesMixin
  } = getScssPageContext(groupName, group, options);

  const firstFilePath = group?.[0]?.data?.file?.path;
  const moduleMeta = (options?.dir && firstFilePath)
    ? parseScssPosterMeta(path.resolve(options.dir, firstFilePath))
    : null;

  const rawDesc = prose?.frontmatter?.intro || info?.groupDescriptions?.[groupName] || "";
  const groupDescription = renderInlineMarkdown(rawDesc);
  const headerMeta = renderScssHeaderMeta(scssMeta, prefixInfo, relatedJs, relatedLayers, moduleMeta).trim();
  const proseContent = prose?.content || "";
  const jumpPopover = renderJumpPopover();

  const hasJsTab = relatedJs.length > 0 || Boolean(jsProse?.content);
  // Route JS-wiring prose ("Architecture: Styling vs. Behavior" / "Choosing a Behavior Pattern") to the JS tab
  const isJsArchitectureProse = hasJsTab && /^##\s+(Architecture:\s*Styling vs\.\s*Behavior|Choosing a Behavior Pattern)/im.test(proseContent);
  const demoTabProse = isJsArchitectureProse ? "" : proseContent;
  const jsTabExtraProse = isJsArchitectureProse ? proseContent : "";

  // Suppress per-demo JS pills for all primary declarative JS modules already listed in the page header
  const defaultJsNames = relatedJs
    .filter(js => js.isDeclarative && !js.isOptional)
    .map(js => js.name);

  const tabs = [];

  if (demos.length > 0) {
    const quickSetupBlock = renderScssSetupBlock({
      groupName,
      scssMeta,
      prefixInfo,
      relatedJs,
      hasSetMixin,
      hasStylesMixin,
      collapsible: true
    });

    const demosMarkup = demos
      .map(d => renderDemoItem(d, title || groupName, {
        showJsBadges: true,
        defaultJsNames
      }).trim())
      .join("\n");

    tabs.push({
      id: `tab-${ groupName }-demo`,
      panelId: `panel-${ groupName }-demo`,
      label: "Demo",
      panelClass: "api-docs__tabpanel--demos",
      content: [
        quickSetupBlock,
        demoTabProse ? [
          `<div class="container-small-fit api-docs__prose wysiwyg">`,
          `{% renderTemplate "md" %}`,
          demoTabProse,
          `{% endrenderTemplate %}`,
          `</div>`
        ].join("\n") : "",
        `<div class="api-docs__demos">`,
        demosMarkup,
        `</div>`
      ].filter(Boolean).join("\n")
    });
  } else {
    const setupBlock = renderScssSetupBlock({
      groupName,
      scssMeta,
      prefixInfo,
      relatedJs,
      hasSetMixin,
      hasStylesMixin,
      collapsible: false
    });

    tabs.push({
      id: `tab-${ groupName }-overview`,
      panelId: `panel-${ groupName }-overview`,
      label: "Overview",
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
  }

  // Sass API tab (with link to Module naming guide)
  tabs.push({
    id: `tab-${ groupName }-api`,
    panelId: `panel-${ groupName }-api`,
    label: "Sass API",
    panelClass: "api-docs__tabpanel--api",
    content: [
      `<div class="api-docs__content wysiwyg container-small-fit">`,
      `<p class="type-small type-light api-docs__naming-hint" data-toc-exclude>Names use the <code>@use "@ulu/frontend/scss" as ulu</code> hub prefix (<code>${ prefixInfo.fullPrefixPattern }</code>). See <a href="/guide/theming/#module-naming">Module naming</a> for details.</p>`,
      `{% renderTemplate "md" %}`,
      markup,
      `{% endrenderTemplate %}`,
      `</div>`
    ].join("\n")
  });

  // JS tab (only shown when relevant — hidden for CSS-only components)
  if (hasJsTab) {
    tabs.push({
      id: `tab-${ groupName }-js`,
      panelId: `panel-${ groupName }-js`,
      label: "JS",
      panelClass: "api-docs__tabpanel--js",
      content: renderScssJsTab(relatedJs, jsProse, jsTabExtraProse)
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
