import { headline, titleCase } from "@ulu/markdown-output-utils";

/**
 * Formats the full namespaced Sass identifier (e.g. ulu.component-modal-set())
 * @param {Object} item
 * @returns {String}
 */
function formatFullSassName(item) {
  const { title, groupName, groupPath = "", data } = item;
  const { context } = data;
  const { type, name } = context;
  const rawName = name || title;

  if (type === "css" || type === "placeholder" || groupName === "index") {
    return title;
  }

  let layerPrefix = "";
  if (groupPath.startsWith("/components/")) {
    layerPrefix = groupName === "components" ? "component-" : `component-${ groupName }-`;
  } else if (groupPath.startsWith("/foundations/base/")) {
    layerPrefix = groupName === "base" ? "base-" : `base-${ groupName }-`;
  } else if (groupPath.startsWith("/foundations/helpers/")) {
    layerPrefix = groupName === "helpers" ? "helper-" : `helper-${ groupName }-`;
  } else {
    layerPrefix = `${ groupName }-`;
  }

  if (type === "variable") {
    return `ulu.$${ layerPrefix }${ rawName }`;
  }
  if (type === "mixin" || type === "function") {
    return `ulu.${ layerPrefix }${ rawName }()`;
  }
  return title;
}

export default ({ item, headlineLevel }) => {
  const { id } = item;
  // Intentionally removed 'access' because private stuff shouldn't be in docs
  const { context, type: variableType } = item.data;
  const { type } = context;
  // content blocks don't get a name/title
  if (type === "content") return;

  const displayName = formatFullSassName(item);

  const label = (title, txt) => `<strong>${ title }</strong>${ txt ? ": " + txt : "" }`;
  const tag = (txt, modifier) => {
    return `<span class="tag${ modifier ? " tag--" + modifier : "" }">${ txt }</span>`;
  };
  const labels = [ 
    tag(label(titleCase(type)), "primary"),
  ];
  if (variableType) {
    labels.push(tag(label("Type", variableType)));
  }
  return `
<div class="sassdoc-item-header">

${ headline("", headlineLevel - 1) } ${ displayName } {#${ id }}

  <div class="sassdoc-item-header__labels">
    ${ labels.join(" ") }
  </div>

</div>

  `;
};