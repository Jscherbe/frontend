import {
  getScssPageContext,
  renderDemoItem,
  renderScssBehaviorBridge
} from "../../../../utils/doc-graph.js";

export default ({ title, info, groupName, group, options }, markup) => {
  const { demos, prose, relatedJs } = getScssPageContext(groupName, group, options);
  const groupDescription = prose?.frontmatter?.intro || info?.groupDescriptions?.[groupName] || "";
  const bridgeMarkup = renderScssBehaviorBridge(relatedJs);
  const proseContent = prose?.content || "";

  const proseBlock = proseContent
    ? `
      <div class="api-docs__prose wysiwyg container">
{% renderTemplate "md" %}
${ proseContent }
{% endrenderTemplate %}
      </div>
    `
    : "";

  if (demos.length > 0 || proseContent) {
    const tabDemosId = `tab-${ groupName }-demos`;
    const tabApiId = `tab-${ groupName }-api`;
    const panelDemosId = `panel-${ groupName }-demos`;
    const panelApiId = `panel-${ groupName }-api`;
    const firstTabLabel = demos.length > 0
      ? (proseContent ? "Overview & Demos" : "Demos")
      : "Overview";

    const demosMarkup = demos
      .map(d => renderDemoItem(d, title || groupName, { showJsBadges: true }))
      .join("\n\n");

    return `
<div class="api-docs">
  <div class="api-docs__intro container-fit">
    <div class="type-large">
      ${ groupDescription }
    </div>
    ${ bridgeMarkup }
  </div>
  <div class="api-docs__tabs tabs tabs--full-width">
    <div class="container-fit">
      <div class="tabs__tablist" role="tablist" data-ulu-tablist='{ "equalHeights": true }'>
        <button class="tabs__tab" role="tab" id="${ tabDemosId }" aria-selected="true" aria-controls="${ panelDemosId }">${ firstTabLabel }</button>
        <button class="tabs__tab" role="tab" id="${ tabApiId }" aria-selected="false" aria-controls="${ panelApiId }">SCSS API</button>
      </div>
    </div>
    
    <div role="tabpanel" id="${ panelDemosId }" class="tabs__tabpanel api-docs__tabpanel api-docs__tabpanel--demos" data-docs-toc-context aria-labelledby="${ tabDemosId }">
      ${ proseBlock }
      ${ demosMarkup ? `<div class="api-docs__demos">${ demosMarkup }</div>` : "" }
    </div>
    
    <div role="tabpanel" id="${ panelApiId }" class="tabs__tabpanel api-docs__tabpanel api-docs__tabpanel--api" data-docs-toc-context aria-labelledby="${ tabApiId }" hidden>
      <div class="api-docs__content wysiwyg container-fit">
{% renderTemplate "md" %}
${ markup }
{% endrenderTemplate %}
      </div>
    </div>
  </div>
</div>
    `;
  }

  return `
<div class="api-docs" data-docs-toc-context>
  <div class="api-docs__no-tabs container-fit">
    <div class="type-large api-docs__intro">
      ${ groupDescription }
    </div>
    ${ bridgeMarkup }
    ${ proseContent ? `
    <div class="api-docs__prose wysiwyg">
{% renderTemplate "md" %}
${ proseContent }
{% endrenderTemplate %}
    </div>
    ` : "" }
    <div class="api-docs__content wysiwyg">
{% renderTemplate "md" %}
${ markup }
{% endrenderTemplate %}
    </div>
  </div>
</div>
  `;
};
