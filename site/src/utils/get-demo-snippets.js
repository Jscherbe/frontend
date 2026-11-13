import { getDocGraph } from "./doc-graph.js";

/**
 * Returns the map of component/module name -> array of demo snippets
 * powered by the unified documentation graph.
 * @param {Boolean} [forceRefresh=false]
 * @returns {Object}
 */
export function getDemoSnippets(forceRefresh = false) {
  const graph = getDocGraph(forceRefresh);
  return graph.snippetsByName;
}
