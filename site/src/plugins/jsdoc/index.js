// https://github.com/jsdoc2md/jsdoc-to-markdown/wiki/How-to-create-one-output-file-per-class

import jsdoc2md from "jsdoc-to-markdown";
import { urlize } from "@ulu/utils/string.js";
import fs from "fs-extra";
import path from "path";
import {
  formatTitle,
  getDocGraph,
  getJsPageContext,
  renderDemoItem,
  renderInlineMarkdown,
  renderJsCategoryIndex,
  renderJsHeaderChips,
  renderJsModuleBridge,
  renderJumpPopover
} from "../../utils/doc-graph.js";
import { parseJsModuleMeta } from "../../utils/module-status.js";

const isSubdir = (parent, dir) => {
  const relative = path.relative(parent, dir);
  return relative && !relative.startsWith("..") && !path.isAbsolute(relative);
};

const src = path.resolve("./lib/js/"); // cwd
const dist = path.resolve("./site/pages/javascript/");

function cleanOutputDir() {
  if (!fs.existsSync(dist)) return;
  fs.readdirSync(dist)
    .forEach(item => {
      // Files we setup manually
      if (item === "index.md") return;
      fs.removeSync(path.join(dist, item));
    });
}

async function output() {
  cleanOutputDir();
  const graph = getDocGraph(true);

  // get template data
  const templateData = await jsdoc2md.getTemplateData({ 
    files: "lib/js/**/*.js",
    configure: "jsdoc.json"
  });

  // Enrich templateData with public @ulu/frontend export names and DOM attribute contracts
  for (const item of templateData) {
    if (item.kind === "module") {
      const baseKey = path.basename(item.name);
      const jsMod = graph.jsModules[baseKey];
      if (jsMod) {
        item.publicExports = jsMod.publicExports;
        item.knownAttributes = jsMod.knownAttributes;
        item.usedInScss = jsMod.usedInScss.map(s => ({
          name: s.name,
          title: s.title,
          url: s.url
        }));
      }
    } else if (item.memberof && item.memberof.startsWith("module:")) {
      const modName = path.basename(item.memberof.replace(/^module:/, ""));
      const jsMod = graph.jsModules[modName];
      const pubName = jsMod?.exportMap?.[item.name];
      if (pubName) {
        item.publicExport = pubName;
        if (pubName !== item.name) {
          const prefixNote = `**Package Export:** \`import { ${ pubName } } from "@ulu/frontend"\``;
          item.description = item.description
            ? `${ prefixNote }\n\n${ item.description }`
            : prefixNote;
        }
      }
    }
  }

  // reduce templateData to an array of module names
  const moduleNames = templateData.reduce((acc, identifier) => {
    if (identifier.kind === "module") {
      acc.push(identifier.name);
    }
    return acc;
  }, []);

  if (process.env.BUILD_MCP) {
    const outputPath = path.resolve("./site/mcp/data/jsdoc.json");
    fs.outputFileSync(outputPath, JSON.stringify(templateData, null, 2));
    console.log(`MCP JSDoc Data written to ${ outputPath }`);
  }

  // create a documentation file for each module
  for (const moduleName of moduleNames) {
    const template = `{{#module name="${ moduleName }"}}{{>docs}}{{/module}}`;
    const moduleDoc = templateData.find(id => id.kind === "module" && id.name === moduleName);
    const renderData = templateData.map(item => {
      if (item === moduleDoc) {
        const { description: _omitted, ...rest } = item;
        return rest;
      }
      return item;
    });
    const rawMarkdown = await jsdoc2md.render({ 
      data: renderData, 
      template: template,
      "heading-depth": 1
    });
    const markdown = rawMarkdown.replace(/^#\s+[^\r\n]+\r?\n+/m, "");
    
    let dirPart = "";
    if (moduleDoc && moduleDoc.meta) {
      dirPart = path.relative(src, moduleDoc.meta.path);
    }

    const targetDir = path.join(dist, dirPart);
    fs.ensureDirSync(targetDir);

    const pageCtx = getJsPageContext(moduleName);
    const baseModName = path.basename(moduleName);
    const isCategoryIndex = moduleDoc?.meta?.filename === "index.js" && baseModName === dirPart;
    const filename = isCategoryIndex ? "index.md" : `${ urlize(baseModName) }.md`;
    const filepath = path.resolve(path.join(targetDir, filename));
    
    const formattedPageTitle = pageCtx.jsModule?.title || formatTitle(urlize(baseModName));
    const content = outputTemplate(baseModName, formattedPageTitle, markdown, pageCtx, moduleDoc, isCategoryIndex);
    fs.writeFileSync(filepath, content);
  }
}

const categoryWeights = {
  ui: 10,
  core: 20,
  utils: 30
};

function outputTemplate(moduleName, pageTitle, content, pageCtx, moduleDoc, isCategoryIndex = false) {
  const key = urlize(moduleName);
  const layout = "sassdoc";
  const toc = true;
  const { jsModule, demos = [], prose, usedInScss = [] } = pageCtx;
  const moduleMeta = isCategoryIndex ? null : parseJsModuleMeta(moduleDoc);
  let statusFrontmatter = "";
  if (moduleMeta?.since?.length > 0) {
    statusFrontmatter += `\nsince: ${ JSON.stringify(moduleMeta.since[0].version) }`;
  }
  if (moduleMeta?.updated?.length > 0) {
    statusFrontmatter += `\nupdated:\n${ moduleMeta.updated.map(u => `  - version: ${ JSON.stringify(u.version) }\n    description: ${ JSON.stringify(u.description || "") }`).join("\n") }`;
  }
  const extraFrontmatter = isCategoryIndex
    ? `\nweight: ${ categoryWeights[key] || 50 }\nhideIndexInMenu: true`
    : (jsModule
        ? `\njsCategory: ${ jsModule.category }\njsTier: ${ jsModule.tier }\njsInitExport: ${ jsModule.initExport || "" }\njsClassExport: ${ jsModule.classExport || "" }\nweight: 10${ statusFrontmatter }`
        : statusFrontmatter);

  if (isCategoryIndex) {
    const catData = renderJsCategoryIndex(key);
    const bodyHtml = [
      `<div class="api-docs" data-docs-toc-context>`,
      `<div class="page__content-header">`,
      `<div class="container-small-fit page__header-band">`,
      `<h1 class="page__title h1 no-margin-top">${ pageTitle }</h1>`,
      `<div class="api-docs__lead type-large type-light">${ catData.lead }</div>`,
      `</div>`,
      `</div>`,
      `<div class="page__body-content container-small-fit">`,
      catData.bodyHtml,
      `</div>`,
      `</div>`
    ].filter(Boolean).join("\n");

    return `---\ntitle: ${ pageTitle }\nlayout: ${ layout }\ntoc: ${ toc }${ extraFrontmatter }\n---\n${ bodyHtml }\n`;
  }

  const rawIntro = prose?.frontmatter?.intro || moduleDoc?.description || "";
  const introText = renderInlineMarkdown(rawIntro);
  const headerChips = renderJsHeaderChips(jsModule, usedInScss, moduleMeta).trim();
  const bridgeMarkup = renderJsModuleBridge(jsModule, usedInScss).trim();
  const proseContent = prose?.content || "";

  const tabs = [];

  if (demos.length > 0) {
    const demosMarkup = demos
      .map(d => renderDemoItem(d, pageTitle, {
        showJsBadges: true,
        showScssSource: true,
        defaultJsNames: [jsModule?.name || key]
      }).trim())
      .join("\n");

    tabs.push({
      id: `tab-${ key }-demos`,
      panelId: `panel-${ key }-demos`,
      label: "Demo",
      panelClass: "api-docs__tabpanel--demos",
      content: [
        `<div class="api-docs__demos">`,
        `{% renderTemplate "njk" %}`,
        demosMarkup,
        `{% endrenderTemplate %}`,
        `</div>`
      ].filter(Boolean).join("\n")
    });
  }

  if (proseContent || bridgeMarkup) {
    tabs.push({
      id: `tab-${ key }-overview`,
      panelId: `panel-${ key }-overview`,
      label: "Overview",
      panelClass: "api-docs__tabpanel--overview",
      content: [
        `<div class="api-docs__overview container-small-fit">`,
        bridgeMarkup,
        proseContent ? [
          `<div class="api-docs__prose wysiwyg">`,
          `{% renderTemplate "md" %}`,
          proseContent,
          `{% endrenderTemplate %}`,
          `</div>`
        ].join("\n") : "",
        `</div>`
      ].filter(Boolean).join("\n")
    });
  }

  if (tabs.length > 0) {
    tabs.push({
      id: `tab-${ key }-api`,
      panelId: `panel-${ key }-api`,
      label: "JS API",
      panelClass: "api-docs__tabpanel--api",
      content: [
        `<div class="api-docs__content wysiwyg container-small-fit">`,
        `{% renderTemplate "md" %}`,
        content,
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

    const bodyHtml = [
      `<div class="api-docs tabs tabs--full-width">`,
      `<div class="page__content-header page__content-header--has-tabs">`,
      `<div class="container-small-fit page__header-band">`,
      `<h1 class="page__title h1 no-margin-top">${ pageTitle }</h1>`,
      introText ? `<div class="api-docs__lead type-large type-light">${ introText }</div>` : "",
      headerChips,
      `</div>`,
      `</div>`,
      `<div class="api-docs__tabs-bar">`,
      `<div class="container-small-fit api-docs__tabs-bar-inner">`,
      `<div class="tabs__tablist" role="tablist" data-ulu-tablist='{ "openByUrlHash": true }'>`,
      tabButtonsHtml,
      `</div>`,
      renderJumpPopover(),
      `</div>`,
      `</div>`,
      tabPanelsHtml,
      `</div>`
    ].filter(Boolean).join("\n");

    return `---\ntitle: ${ pageTitle }\nlayout: ${ layout }\ntoc: ${ toc }${ extraFrontmatter }\n---\n${ bodyHtml }\n`;
  }

  const bodyHtml = [
    `<div class="api-docs" data-docs-toc-context>`,
    `<div class="page__content-header page__content-header--has-tabs">`,
    `<div class="container-small-fit page__header-band">`,
    `<h1 class="page__title h1 no-margin-top">${ pageTitle }</h1>`,
    introText ? `<div class="api-docs__lead type-large type-light">${ introText }</div>` : "",
    headerChips,
    `</div>`,
    `</div>`,
    `<div class="api-docs__tabs-bar api-docs__tabs-bar--jump-only">`,
    `<div class="container-small-fit api-docs__tabs-bar-inner">`,
    renderJumpPopover(),
    `</div>`,
    `</div>`,
    `<div class="page__body-content container-small-fit">`,
    bridgeMarkup,
    `<div class="api-docs__content wysiwyg">`,
    `{% renderTemplate "md" %}`,
    content,
    `{% endrenderTemplate %}`,
    `</div>`,
    `</div>`,
    `</div>`
  ].filter(Boolean).join("\n");

  return `---\ntitle: ${ pageTitle }\nlayout: ${ layout }\ntoc: ${ toc }${ extraFrontmatter }\n---\n${ bodyHtml }\n`;
}

export default async function plugin(eleventyConfig) {
  await output();
  eleventyConfig.addWatchTarget(src);
  eleventyConfig.on("eleventy.beforeWatch", async (changedFiles) => {
    const isWithin = changedFiles.some(filepath => isSubdir(src, filepath));
    if (isWithin) {
      await output();
    }
  });
  return {};
}
