/**
 * Main site navigation (header + mobile menu)
 * - Single place to update section URLs
 * - "match" is the URL prefix(es) that mark the section as active
 */
export const main = [
  { title: "Guides", url: "/guide/", match: [ "/guide/" ], iconClass: "fas fa-book" },
  { title: "Components", url: "/components/", match: [ "/components/" ], iconClass: "fas fa-cubes" },
  { title: "Foundations", url: "/foundations/", match: [ "/foundations/" ], iconClass: "fas fa-layer-group" },
  { title: "JavaScript", url: "/javascript/", match: [ "/javascript/" ], iconClass: "fab fa-js" }
];

export default { main };

