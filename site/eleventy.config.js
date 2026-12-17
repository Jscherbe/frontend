/* eslint-env node */
import { EleventyHtmlBasePlugin, EleventyRenderPlugin } from "@11ty/eleventy";
import markdownItAnchor from "markdown-it-anchor";
import tocPlugin from "eleventy-plugin-nesting-toc";
import syntaxHighlight from "@11ty/eleventy-plugin-syntaxhighlight";
import markdownItAttrs from "markdown-it-attrs";
import navTreePlugin from "@ulu/eleventy-plugin-nav-tree";
import sassdocPlugin from "./src/plugins/sassdoc/index.js";
import optionsTablePlugin from "./src/plugins/options-table/index.js";
import jsdocPlugin from "./src/plugins/jsdoc/index.js";
import mcpSnippetsPlugin from "./src/plugins/mcp-snippets/index.js";
import { shortcodes, pairedShortcodes } from "./src/templates/shortcodes/index.js";
import pluginCodePreview from "./src/plugins/code-preview/index.js";
import { getMenuBadgeStatus, renderStatusHeaderTag } from "./src/utils/module-status.js";

const { NO_DOC_GEN } = process.env;

export default async function(eleventyConfig) {
  eleventyConfig.setQuietMode(true); // Reduce logs
  eleventyConfig.addPassthroughCopy("site/pages/.nojekyll"); 
  eleventyConfig.setServerPassthroughCopyBehavior("copy");
  eleventyConfig.addWatchTarget("site/pages/**/*.twig");

  eleventyConfig.addPlugin(tocPlugin, {
    tags: ["h2", "h3"],
    wrapper: "div",
    headingText: "Jump To:"
  });

  // Syntax highlighting
  // - We have a custom theme
  eleventyConfig.addPlugin(syntaxHighlight, {
    async init({ Prism }) {
      await import("prismjs/plugins/custom-class/prism-custom-class.js")
        .then(() => console.log("Prism plugin loaded"))
        .catch((err) => console.error(err));

      Prism.plugins.customClass.prefix("pjs-");
    }
  });
  
  // Internal plugin for code/preview
  eleventyConfig.addPlugin(pluginCodePreview);

  eleventyConfig.amendLibrary("md", md => {
    md.use(markdownItAttrs);
    md.use(markdownItAnchor);
  });

  if (!NO_DOC_GEN) {
    eleventyConfig.addPlugin(jsdocPlugin);
    eleventyConfig.addPlugin(sassdocPlugin);
    eleventyConfig.addPlugin(mcpSnippetsPlugin);
  }
  
  // Adds table markup output from data
  eleventyConfig.addPlugin(optionsTablePlugin);

  // Overwrite asset paths like hugo
  eleventyConfig.addPlugin(EleventyHtmlBasePlugin);  

  // Allow importing MD from outside sources (ie. Changelog)
  eleventyConfig.addPlugin(EleventyRenderPlugin);

  // Collections for contextual sidebar
  eleventyConfig.addCollection("scssNav", function(collectionApi) {
    return collectionApi.getAll().filter(item => {
      return item.url.startsWith("/scss/");
    });
  });
  eleventyConfig.addCollection("javascriptNav", function(collectionApi) {
    return collectionApi.getAll().filter(item => {
      return item.url.startsWith("/javascript/");
    });
  });
  eleventyConfig.addCollection("guideNav", function(collectionApi) {
    return collectionApi.getAll().filter(item => {
      return item.url.startsWith("/guide/");
    });
  });

  // Builds Navigation (output uses the Ulu menu-stack component markup)
  eleventyConfig.addPlugin(navTreePlugin, {
    toHtml: {
      class: "menu-stack",
      wrapper: true,
      wrapperElement: "div",
      collapsible: true,
      collapsibleIndexLabel: "Overview",
      formatLink: menuLinkFormatter,
      formatToggle: menuToggleFormatter,
      shouldCollapseNode({ depth }) {
        return depth === 1;
      }
    }
  }); 

  // Whether a main nav item (see data/nav.js) matches the current page url
  eleventyConfig.addFilter("navActive", (item, url) => {
    return item.match.some(prefix => url.startsWith(prefix));
  });

  // Render page header status tag (New / Updated / Since) from frontmatter
  eleventyConfig.addFilter("statusHeaderTag", (meta) => {
    return renderStatusHeaderTag(meta);
  });

  // Register all site shortcodes
  Object.entries(shortcodes)
    .forEach(([name, fn]) => eleventyConfig.addShortcode(name, fn));
  Object.entries(pairedShortcodes)
    .forEach(([name, fn]) => eleventyConfig.addPairedShortcode(name, fn));

  // Create shortcode for demo markup

  
  return {
    dir: {
      input: "site/pages",
      includes: "../src/templates",
      layouts: "../src/templates/layouts",
      data: "../src/data",
    }
  };
}

function menuLinkFormatter({ node, options, isCollapsibleIndex }) {
  const { data } = node.entry;
  const classname = options.class;
  const isComponentCategory = node.url.startsWith("/scss/components/") && node.url.split("/").length === 5;
  const extraClass = isComponentCategory ? `${ classname }__link-text--label` : "";
  const icon = () => `
    <span class="${ classname }__link-icon ${ data.iconClass }" aria-hidden="true"></span>
  `;
  const statusBadge = !isCollapsibleIndex ? getMenuBadgeStatus(data) : null;
  let statusBadgeHtml = "";
  if (statusBadge) {
    const safeTitle = statusBadge.title.replace(/"/g, "&quot;");
    if (statusBadge.type === "updated") {
      statusBadgeHtml = `<span class="${ classname }__badge ${ classname }__badge--updated" data-ulu-tooltip="${ safeTitle }">${ statusBadge.label }</span>`;
    } else {
      statusBadgeHtml = `<span class="${ classname }__badge ${ classname }__badge--${ statusBadge.type }" title="${ safeTitle }">${ statusBadge.label }</span>`;
    }
  }
  return `
    ${ data.iconClass && !isCollapsibleIndex ? icon() : "" }
    <span class="${ classname }__link-text ${ extraClass }">
      ${ isCollapsibleIndex ? (options.collapsibleIndexLabel || "Overview") : data.title }
    </span>
    ${ statusBadgeHtml }
  `;
}
function menuToggleFormatter({ node, options }) {
  const classname = options.class;
  return `
    <span class="${ classname }__toggle-content">
      ${ menuLinkFormatter({ node, options }) }
    </span>
    <span class="${ classname }__toggle-icon css-icon css-icon--angle-down-to-up" aria-hidden="true"></span>
  `;
}

