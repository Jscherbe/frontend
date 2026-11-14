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
  renderJsModuleBridge
} from "../../utils/doc-graph.js";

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
    const markdown = await jsdoc2md.render({ 
      data: renderData, 
      template: template,
      "heading-depth": 1
    });
    
    let dirPart = "";
    if (moduleDoc && moduleDoc.meta) {
      dirPart = path.relative(src, moduleDoc.meta.path);
    }

    const targetDir = path.join(dist, dirPart);
    fs.ensureDirSync(targetDir);

    const pageCtx = getJsPageContext(moduleName);
    const baseModName = path.basename(moduleName);
    const filename = `${ urlize(baseModName) }.md`;
    const filepath = path.resolve(path.join(targetDir, filename));
    
    const formattedPageTitle = pageCtx.jsModule?.title || formatTitle(urlize(baseModName));
    const content = outputTemplate(baseModName, formattedPageTitle, markdown, pageCtx, moduleDoc);
    fs.writeFileSync(filepath, content);
  }
}

function outputTemplate(moduleName, pageTitle, content, pageCtx, moduleDoc) {
  const key = urlize(moduleName);
  const layout = "sassdoc";
  const toc = true;
  const { jsModule, demos = [], prose, usedInScss = [] } = pageCtx;

  const introText = prose?.frontmatter?.intro || moduleDoc?.description || "";
  const bridgeMarkup = renderJsModuleBridge(jsModule, usedInScss);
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
    const tabDemosId = `tab-${ key }-demos`;
    const tabApiId = `tab-${ key }-api`;
    const panelDemosId = `panel-${ key }-demos`;
    const panelApiId = `panel-${ key }-api`;
    const firstTabLabel = demos.length > 0
      ? (proseContent ? "Overview & Demos" : "Demos")
      : "Overview";

    const demosMarkup = demos
      .map(d => renderDemoItem(d, pageTitle, { showJsBadges: true, showScssSource: true }))
      .join("\n\n");

    return `\
---
title: ${ pageTitle }
layout: ${ layout }
toc: ${ toc }
---
<div class="api-docs">
  <div class="api-docs__intro container-fit">
    ${ introText ? `<div class="type-large">${ introText }</div>` : "" }
    ${ bridgeMarkup }
  </div>
  <div class="api-docs__tabs tabs tabs--full-width">
    <div class="container-fit">
      <div class="tabs__tablist" role="tablist" data-ulu-tablist='{ "equalHeights": true }'>
        <button class="tabs__tab" role="tab" id="${ tabDemosId }" aria-selected="true" aria-controls="${ panelDemosId }">${ firstTabLabel }</button>
        <button class="tabs__tab" role="tab" id="${ tabApiId }" aria-selected="false" aria-controls="${ panelApiId }">JS API</button>
      </div>
    </div>
    <div role="tabpanel" id="${ panelDemosId }" class="tabs__tabpanel api-docs__tabpanel api-docs__tabpanel--demos" data-docs-toc-context aria-labelledby="${ tabDemosId }">
      ${ proseBlock }
      ${ demosMarkup ? `
      <div class="api-docs__demos">
{% renderTemplate "njk" %}
${ demosMarkup }
{% endrenderTemplate %}
      </div>
      ` : "" }
    </div>
    <div role="tabpanel" id="${ panelApiId }" class="tabs__tabpanel api-docs__tabpanel api-docs__tabpanel--api" data-docs-toc-context aria-labelledby="${ tabApiId }" hidden>
      <div class="api-docs__content wysiwyg container-fit">
{% renderTemplate "md" %}
${ content }
{% endrenderTemplate %}
      </div>
    </div>
  </div>
</div>
`;
  }

  return `\
---
title: ${ pageTitle }
layout: ${ layout }
toc: ${ toc }
---
<div class="api-docs" data-docs-toc-context>
  <div class="api-docs__no-tabs container-fit">
    <div class="api-docs__intro">
      ${ introText ? `<div class="type-large">${ introText }</div>` : "" }
      ${ bridgeMarkup }
    </div>
    ${ proseContent ? `
    <div class="api-docs__prose wysiwyg">
{% renderTemplate "md" %}
${ proseContent }
{% endrenderTemplate %}
    </div>
    ` : "" }
    <div class="api-docs__content wysiwyg">
{% renderTemplate "md" %}
${ content }
{% endrenderTemplate %}
    </div>
  </div>
</div>
`;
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
