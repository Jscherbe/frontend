/**
 * Main site navigation (header + mobile menu)
 * - Single place to update section URLs
 * - "match" is the URL prefix(es) that mark the section as active
 */
export const main = [
  { title: "Guides", url: "/guide/", match: [ "/guide/" ], iconClass: "fas fa-book" },
  { title: "Showcase", url: "/showcase/", match: [ "/showcase/" ], iconClass: "fas fa-th-large" },
  { title: "SCSS", url: "/scss/", match: [ "/scss/" ], iconClass: "fab fa-sass" },
  { title: "JavaScript", url: "/javascript/", match: [ "/javascript/" ], iconClass: "fab fa-js" }
];

export default { main };

