import fs from "fs-extra";
import path from "path";
import { fileURLToPath } from "url";
import { getDocGraph, getJsPageContext } from "../src/utils/doc-graph.js";

const __dirname = path.dirname(fileURLToPath(import.meta.url));

const sassdocPath = path.resolve(__dirname, "../mcp/data/sassdoc.json");
const jsdocPath = path.resolve(__dirname, "../mcp/data/jsdoc.json");
const snippetsPath = path.resolve(__dirname, "../mcp/data/snippets.json");

const distDir = path.resolve(__dirname, "../../dist/");

// Ensure dist directory exists
fs.ensureDirSync(distDir);

let sassData = {};
let jsData = [];
let rawSnippetsData = {};

try {
  if (fs.existsSync(sassdocPath)) {
    sassData = JSON.parse(fs.readFileSync(sassdocPath, "utf-8"));
  }
} catch (e) {
  console.error("Warning: Failed to load sassdoc data", e);
}

try {
  if (fs.existsSync(jsdocPath)) {
    jsData = JSON.parse(fs.readFileSync(jsdocPath, "utf-8"));
  }
} catch (e) {
  console.error("Warning: Failed to load jsdoc data", e);
}

try {
  if (fs.existsSync(snippetsPath)) {
    rawSnippetsData = JSON.parse(fs.readFileSync(snippetsPath, "utf-8"));
  }
} catch (e) {
  console.error("Warning: Failed to load snippets data", e);
}

const graph = getDocGraph(true);

const snippetsData = {};
const configurationData = {};
const referenceData = {};
const guidesData = {};

/**
 * Formats a concise JS dependency note for MCP snippet descriptions
 * @param {Array<Object>} usedJs
 * @returns {String}
 */
function formatJsDependencyNote(usedJs = []) {
  if (!usedJs || usedJs.length === 0) return "";
  const lines = usedJs.map(js => {
    const exp = js.initExport
      ? `import { ${ js.initExport } } from "@ulu/frontend";`
      : (js.classExport ? `import { ${ js.classExport } } from "@ulu/frontend";` : "");
    const attrs = (js.matchedAttributes || []).join(", ");
    return `- JS Behavior \`${ js.name }\`${ attrs ? ` (attributes: \`${ attrs }\`)` : "" }${ exp ? ` — \`${ exp }\`` : "" }`;
  });
  return `**Required JavaScript Behavior:**\n${ lines.join("\n") }`;
}

// 1. Build enriched Snippets (Builder Tier) from unified graph
const sourceSnippets = Object.keys(graph.snippetsByName).length > 0
  ? graph.snippetsByName
  : rawSnippetsData;

for (const [componentName, demos] of Object.entries(sourceSnippets)) {
  const scssMeta = graph.scssMetaByName[componentName];
  const prose = scssMeta?.prose || graph.jsModules[componentName]?.prose || null;

  snippetsData[componentName] = demos.map((demo, idx) => {
    const parts = [];
    if (idx === 0 && prose?.content) {
      parts.push(`### Component Overview\n${ prose.content }`);
    }
    if (demo.description) {
      parts.push(demo.description.trim());
    }
    const jsNote = formatJsDependencyNote(demo.usedJs);
    if (jsNote) {
      parts.push(jsNote);
    }
    return {
      title: demo.title || "Example",
      description: parts.join("\n\n"),
      html: demo.html,
      usedJs: (demo.usedJs || []).map(j => ({
        name: j.name,
        initExport: j.initExport,
        classExport: j.classExport,
        attributes: j.matchedAttributes
      }))
    };
  });
}

// Also populate snippets for JS modules that reuse SCSS component demos (e.g. dialog, modal-builder, proxy-click)
for (const [jsName, jsMod] of Object.entries(graph.jsModules)) {
  if (!snippetsData[jsName]) {
    const jsCtx = getJsPageContext(jsName);
    if (jsCtx.demos && jsCtx.demos.length > 0) {
      snippetsData[jsName] = jsCtx.demos.map((demo, idx) => {
        const parts = [];
        if (idx === 0 && jsMod.prose?.content) {
          parts.push(`### Module Overview\n${ jsMod.prose.content }`);
        }
        if (demo.fromScssComponent) {
          parts.push(`*Styled using the \`${ demo.fromScssComponent.name }\` SCSS component.*`);
        }
        if (demo.description) {
          parts.push(demo.description.trim());
        }
        const jsNote = formatJsDependencyNote(demo.usedJs);
        if (jsNote) {
          parts.push(jsNote);
        }
        return {
          title: demo.title || "Example",
          description: parts.join("\n\n"),
          html: demo.html
        };
      });
    }
  }
}

// 2. Map Guides into conceptual tier (including colocated component/module prose)
const guideDir = path.resolve(__dirname, "../pages/guide");
if (fs.existsSync(guideDir)) {
  const extractGuides = (dir, prefix = "") => {
    const entries = fs.readdirSync(dir);
    for (const entry of entries) {
      const fullPath = path.join(dir, entry);
      const isDir = fs.lstatSync(fullPath).isDirectory();
      if (isDir) {
        extractGuides(fullPath, `${ prefix }${ entry }/`);
      } else if (entry.endsWith(".md") || entry.endsWith(".mdx")) {
        let content = fs.readFileSync(fullPath, "utf-8");
        const id = `${ prefix }${ entry.replace(/\.mdx?$/, "") }`.replace(/\/index$/, "");
        if (id === "index") continue;

        let title = id;
        let description = `Guide for ${ id }`;
        
        const frontmatterMatch = content.match(/^---\r?\n([\s\S]*?)\r?\n---/);
        if (frontmatterMatch) {
          const fm = frontmatterMatch[1];
          const titleMatch = fm.match(/title:\s*(.*)/);
          const descMatch = fm.match(/description:\s*(.*)/);
          if (titleMatch) title = titleMatch[1].trim().replace(/^['"]|['"]$/g, "");
          if (descMatch) description = descMatch[1].trim().replace(/^['"]|['"]$/g, "");
          
          content = content.replace(frontmatterMatch[0], "").trim();
        }

        guidesData[id] = {
          title,
          description,
          content
        };
      }
    }
  };
  extractGuides(guideDir);
}

// Add colocated SCSS & JS prose files to guides as well
for (const [compName, meta] of Object.entries(graph.scssMetaByName)) {
  if (meta.prose?.content) {
    guidesData[`component/${ compName }`] = {
      title: `${ meta.title } Component Guide`,
      description: meta.prose.frontmatter?.intro || `Overview and usage guide for the ${ compName } SCSS component.`,
      content: meta.prose.content
    };
  }
}
for (const [jsName, jsMod] of Object.entries(graph.jsModules)) {
  if (jsMod.prose?.content) {
    guidesData[`javascript/${ jsName }`] = {
      title: `${ jsMod.title } JS Module Guide`,
      description: jsMod.prose.frontmatter?.intro || `Overview and DOM contract for the ${ jsName } JS module.`,
      content: jsMod.prose.content
    };
  }
}

// 3. Map SassDoc into Configuration & Reference tiers
for (const [groupName, items] of Object.entries(sassData)) {
  referenceData[groupName] = items.map(item => {
    const { $item, ...rest } = item;
    return rest;
  });
  
  const configItems = items.filter(item => item.context && item.context.type === "variable" && item.context.name === "config");
  if (configItems.length > 0) {
    const scssMeta = graph.scssMetaByName[groupName];
    const proseText = scssMeta?.prose?.content ? `\n\n${ scssMeta.prose.content }` : "";
    const setMixinPrefix = scssMeta?.section === "components" ? `component-${ groupName }` : groupName;

    // Deduplicate properties by name (in case multiple files contributed to groupName)
    const propMap = new Map();
    for (const item of configItems) {
      for (const p of item.property || []) {
        if (!propMap.has(p.name)) {
          propMap.set(p.name, {
            name: p.name,
            type: p.type,
            description: p.description,
            default: p.default
          });
        }
      }
    }

    configurationData[groupName] = {
      description: `SCSS Configuration for ${ groupName }. To override these defaults, use the set mixin: \`@include ulu.${ setMixinPrefix }-set(( "property": "value" ));\`${ proseText }`,
      properties: Array.from(propMap.values())
    };
  }
}

// 4. Map JSDoc & JS Module Metadata into Reference & Configuration tiers
for (const item of jsData) {
  const rawGroup = item.memberof || item.name;
  if (rawGroup) {
    const cleanGroup = path.basename(rawGroup.replace(/^module:/, "").split(/[.~#]/)[0]);
    if (!referenceData[cleanGroup]) referenceData[cleanGroup] = [];
    referenceData[cleanGroup].push(item);
  }
}

for (const [jsName, jsMod] of Object.entries(graph.jsModules)) {
  const exportSummary = jsMod.publicExports.length > 0
    ? `Public \`@ulu/frontend\` exports: \`${ jsMod.publicExports.join("`, `") }\`.`
    : "";
  const attrSummary = jsMod.knownAttributes.length > 0
    ? `DOM Attributes: \`${ jsMod.knownAttributes.join("`, `") }\`.`
    : "";
  const usedWithSummary = jsMod.usedInScss.length > 0
    ? `Used with SCSS components: ${ jsMod.usedInScss.map(s => `\`${ s.name }\``).join(", ") }.`
    : "";
  const jsSummaryLine = [exportSummary, attrSummary, usedWithSummary].filter(Boolean).join(" ");

  if (configurationData[jsName]) {
    // Append JS contract info to existing SCSS configuration entry (e.g. popover, tabs, slider, flipcard, switch)
    if (jsSummaryLine) {
      configurationData[jsName].description += `\n\n**JavaScript Module (\`${ jsName }\`):** ${ jsSummaryLine }`;
    }
  } else if (jsSummaryLine || jsMod.prose?.content) {
    configurationData[jsName] = {
      description: [
        `JavaScript Module \`${ jsName }\` (${ jsMod.category }).`,
        jsSummaryLine,
        jsMod.prose?.content || ""
      ].filter(Boolean).join("\n\n"),
      properties: []
    };
  }
}

const providerData = {
  name: "@ulu/frontend",
  prefix: "ulu",
  snippets: snippetsData,           // Builder Tier
  configuration: configurationData, // Styling & Contract Tier
  reference: referenceData,         // In-Depth Tier
  guides: guidesData                // Conceptual Tier
};

// Write the data JSON
const dataPath = path.join(distDir, "mcp-data.json");
fs.writeJsonSync(dataPath, providerData, { spaces: 2 });
console.log(`Provider data written to ${ dataPath }`);
