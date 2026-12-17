import fs from "fs-extra";
import path from "path";
import yaml from "yaml";
import matter from "gray-matter";
import MarkdownIt from "markdown-it";
import { Window } from "happy-dom";
import { urlize } from "@ulu/utils/string.js";
import { when } from "@ulu/utils/templating.js";
import { renderStatusHeaderTag } from "./module-status.js";

const mdInline = new MarkdownIt({ html: false });

/**
 * Escapes HTML special characters (&, <, >, ") using markdown-it's utility
 * @param {String} str
 * @returns {String}
 */
export function escapeHtml(str) {
  if (!str) return "";
  return mdInline.utils.escapeHtml(String(str));
}

/**
 * Renders an inline markdown string to HTML using markdown-it (with raw HTML escaped)
 * @param {String} str
 * @returns {String}
 */
export function renderInlineMarkdown(str) {
  if (!str) return "";
  const cleaned = String(str)
    .replace(/^\s*\|\s*\r?\n/, "")
    .trim();
  return mdInline.renderInline(cleaned);
}

/**
 * Strips inline markdown syntax to plain text using markdown-it's inline token parser
 * @param {String} str
 * @returns {String}
 */
export function stripInlineMarkdown(str) {
  if (!str) return "";
  const tokens = mdInline.parseInline(String(str).trim(), {});
  const children = tokens[0]?.children || [];
  return children
    .map(token => (token.type === "softbreak" || token.type === "hardbreak" ? " " : token.content))
    .join("")
    .trim();
}

const libDir = path.resolve("./lib/");
const scssDir = path.resolve("./lib/scss/");
const jsDir = path.resolve("./lib/js/");

/**
 * Strips the minimum common indentation from a string
 * @param {String} str
 * @returns {String}
 */
export function stripIndent(str) {
  const match = str.match(/^[ \t]*(?=\S)/gm);
  if (!match) return str;
  const indent = Math.min(...match.map(x => x.length));
  const re = new RegExp(`^[ \\t]{${ indent }}`, "gm");
  return indent > 0 ? str.replace(re, "") : str;
}

/**
 * Formats a hyphenated module or component slug into a human-readable title
 * @param {String} str
 * @returns {String}
 */
export function formatTitle(str) {
  const abbreviations = {
    "ui": "UI",
    "css": "CSS",
    "js": "JS",
    "api": "API",
    "scss": "SCSS",
    "html": "HTML",
    "id": "ID",
    "dom": "DOM",
    "iframe": "Iframe"
  };
  return str.split("-").map(word => {
    const lower = word.toLowerCase();
    if (abbreviations[lower]) {
      return abbreviations[lower];
    }
    return word.charAt(0).toUpperCase() + word.slice(1);
  }).join(" ");
}

/**
 * Parses YAML frontmatter and markdown content from a markdown string
 * @param {String} rawContent
 * @returns {Object} { frontmatter, content }
 */
export function parseFrontmatter(rawContent) {
  try {
    const parsed = matter(rawContent);
    return {
      frontmatter: parsed.data || {},
      content: parsed.content.trim()
    };
  } catch (err) {
    console.error("Error parsing markdown frontmatter:", err);
    return {
      frontmatter: {},
      content: rawContent.trim()
    };
  }
}

/**
 * Resolves the documentation URL and category info for an SCSS file
 * @param {String} filePath Absolute or relative path to the SCSS file
 * @returns {Object}
 */
export function getScssFileMeta(filePath) {
  const absPath = path.resolve(filePath);
  const relToScss = path.relative(scssDir, absPath).replace(/\\/g, "/");
  const parts = relToScss.split("/");
  const baseName = path.basename(absPath).replace(/\.(demo\.html|scss|md)$/, "").replace(/^_/, "");
  const slug = urlize(baseName);

  if (parts[0] === "components" && parts.length >= 3) {
    const subCategory = parts[1];
    return {
      name: baseName,
      slug,
      title: formatTitle(baseName),
      section: "components",
      subCategory,
      relPath: relToScss,
      key: `components/${ subCategory }/${ baseName }`,
      url: `/scss/components/${ subCategory }/${ slug }/`
    };
  }
  if (parts[0] === "base") {
    return {
      name: baseName,
      slug,
      title: formatTitle(baseName),
      section: "base",
      subCategory: null,
      relPath: relToScss,
      key: `base/${ baseName }`,
      url: `/scss/base/${ slug }/`
    };
  }
  if (parts[0] === "helpers") {
    return {
      name: baseName,
      slug,
      title: formatTitle(baseName),
      section: "helpers",
      subCategory: null,
      relPath: relToScss,
      key: `helpers/${ baseName }`,
      url: `/scss/helpers/${ slug }/`
    };
  }
  return {
    name: baseName,
    slug,
    title: formatTitle(baseName),
    section: "core",
    subCategory: null,
    relPath: relToScss,
    key: `core/${ baseName }`,
    url: `/scss/core/${ slug }/`
  };
}

/**
 * Scans JS barrel files (core/index.js, ui/index.js, utils/index.js) and module files
 * to build a complete map of JS modules, their public @ulu/frontend exports, and data-* attributes.
 * @returns {Object} Map of moduleName -> moduleInfo
 */
export function buildJsModulesIndex() {
  const categories = ["core", "ui", "utils"];
  const modules = {};

  for (const category of categories) {
    const catDir = path.join(jsDir, category);
    if (!fs.existsSync(catDir)) continue;

    // 1. Parse barrel index.js for public re-exports
    const barrelPath = path.join(catDir, "index.js");
    const barrelExportsByFile = {};

    if (fs.existsSync(barrelPath)) {
      const barrelContent = fs.readFileSync(barrelPath, "utf-8");
      const exportRegex = /export\s*\{([\s\S]*?)\}\s*from\s*["']\.\/([^"']+)\.js["']/g;
      let match;
      while ((match = exportRegex.exec(barrelContent)) !== null) {
        const specifiersRaw = match[1];
        const fileSlug = match[2];
        if (!barrelExportsByFile[fileSlug]) {
          barrelExportsByFile[fileSlug] = [];
        }
        const specifiers = specifiersRaw
          .split(",")
          .map(s => s.replace(/\/\/.*$/gm, "").trim())
          .filter(Boolean);

        for (const spec of specifiers) {
          const asMatch = spec.match(/^(\S+)\s+as\s+(\S+)$/);
          const internalName = asMatch ? asMatch[1] : spec;
          const publicName = asMatch ? asMatch[2] : spec;
          const alreadyExists = barrelExportsByFile[fileSlug].some(
            e => e.internalName === internalName && e.publicName === publicName
          );
          if (!alreadyExists) {
            barrelExportsByFile[fileSlug].push({
              internalName,
              publicName
            });
          }
        }
      }
    }

    // 2. Scan all .js source files in category directory
    const files = fs.readdirSync(catDir).filter(
      f => f.endsWith(".js") && !f.endsWith(".test.js") && f !== "index.js"
    );

    for (const file of files) {
      const moduleName = path.basename(file, ".js");
      const filePath = path.join(catDir, file);
      const source = fs.readFileSync(filePath, "utf-8");
      const exportsList = barrelExportsByFile[moduleName] || [];
      const exportMap = {};
      exportsList.forEach(e => {
        exportMap[e.internalName] = e.publicName;
      });

      const initEntry = exportsList.find(e => e.internalName === "init");
      const defaultsEntry = exportsList.find(e => e.internalName === "defaults");
      const setDefaultsEntry = exportsList.find(e => e.internalName === "setDefaults");
      const classEntry = exportsList.find(e => /^[A-Z]/.test(e.publicName) && e.publicName !== "LOG_LEVELS");

      // Strip comments before scanning for data-ulu-* literals so JSDoc examples don't false-match
      const codeWithoutComments = source
        .replace(/\/\*[\s\S]*?\*\//g, "")
        .replace(/\/\/.*$/gm, "");

      // Extract base data attributes
      const baseAttributes = new Set();
      const knownAttributes = new Set();

      const baseAttrRegex = /baseAttribute\s*[:=]\s*["']([^"']+)["']/g;
      let attrMatch;
      while ((attrMatch = baseAttrRegex.exec(codeWithoutComments)) !== null) {
        baseAttributes.add(attrMatch[1]);
        knownAttributes.add(attrMatch[1]);
      }

      // Check for explicit data-ulu-* strings in the file code
      const literalAttrRegex = /["'](\[?(?:data-ulu-[a-z0-9-]+|data-grid(?:-item)?)\]?)["']/g;
      while ((attrMatch = literalAttrRegex.exec(codeWithoutComments)) !== null) {
        const cleaned = attrMatch[1].replace(/^\[|\]$/g, "");
        if (cleaned.endsWith("-init") || cleaned.endsWith("-child-init")) continue;
        knownAttributes.add(cleaned);
        if (baseAttributes.size === 0) {
          // Derive base prefix for modules like programmatic-modal or print-details
          const derived = cleaned
            .replace(/-(trigger|opened|close|content|arrow|target|remote|source|state)$/, "");
          baseAttributes.add(derived);
        }
      }

      // Check initializer.getAttribute("...") / initializer.attributeSelector("...") / key: "..."
      const baseArr = Array.from(baseAttributes);
      if (baseArr.length > 0) {
        const primaryBase = baseArr[0];
        const subKeyRegex = /(?:getAttribute|attributeSelector)\(\s*["']([a-z0-9-]+)["']\s*\)|key\s*:\s*["']([a-z0-9-]+)["']/g;
        while ((attrMatch = subKeyRegex.exec(codeWithoutComments)) !== null) {
          const subKey = attrMatch[1] || attrMatch[2];
          if (subKey && subKey !== "init") {
            knownAttributes.add(`${ primaryBase }-${ subKey }`);
          }
        }
      }

      // Load optional colocated .md prose for this JS module
      const mdPath = path.join(catDir, `${ moduleName }.md`);
      let prose = null;
      if (fs.existsSync(mdPath)) {
        prose = parseFrontmatter(fs.readFileSync(mdPath, "utf-8"));
      }

      // Extract JSDoc @description from source header comment
      const descMatch = source.match(/\/\*\*[\s\S]*?@description\s+([\s\S]*?)\*\//);
      const jsdocDescription = descMatch
        ? descMatch[1]
            .split(/\r?\n/)
            .map(l => l.replace(/^\s*\*\s?/, "").trim())
            .filter(l => l && !l.startsWith("@"))
            .join(" ")
            .trim()
        : "";

      const isDeclarative = Boolean(initEntry);
      const tier = category === "ui"
        ? (isDeclarative ? "declarative" : "programmatic")
        : category;

      const modObj = {
        name: moduleName,
        slug: urlize(moduleName),
        title: prose?.frontmatter?.title || formatTitle(moduleName),
        description: prose?.frontmatter?.intro || jsdocDescription,
        category,
        tier,
        isDeclarative,
        url: `/javascript/${ category }/${ urlize(moduleName) }/`,
        filePath,
        relPath: path.relative(libDir, filePath).replace(/\\/g, "/"),
        exports: exportsList,
        exportMap,
        publicExports: exportsList.map(e => e.publicName),
        initExport: initEntry ? initEntry.publicName : null,
        classExport: classEntry ? classEntry.publicName : null,
        defaultsExport: defaultsEntry ? defaultsEntry.publicName : null,
        setDefaultsExport: setDefaultsEntry ? setDefaultsEntry.publicName : null,
        baseAttributes: Array.from(baseAttributes),
        knownAttributes: Array.from(knownAttributes),
        prose,
        usedInScss: [],
        relatedScssNames: new Set(prose?.frontmatter?.relatedScss || [])
      };

      const mapKey = (modules[moduleName] && category !== "ui")
        ? `${ category }/${ moduleName }`
        : moduleName;
      if (modules[moduleName] && category === "ui") {
        const prev = modules[moduleName];
        modules[`${ prev.category }/${ prev.name }`] = prev;
      }
      modules[mapKey] = modObj;
    }
  }

  return modules;
}

/**
 * Detects which JS modules are referenced by data-* attributes in an HTML snippet
 * or explicitly listed in relatedJs metadata.
 * @param {String} html
 * @param {Object} jsModules Map from buildJsModulesIndex()
 * @param {Array<String>} [explicitRelatedJs=[]]
 * @returns {Array<Object>}
 */
export function detectJsModulesInHtml(html, jsModules, explicitRelatedJs = []) {
  const matchedByModule = new Map();

  // Add explicit relatedJs first
  for (const modName of explicitRelatedJs) {
    const mod = jsModules[modName];
    if (mod) {
      matchedByModule.set(mod.name, {
        module: mod,
        matchedAttributes: new Set(mod.baseAttributes)
      });
    }
  }

  if (html) {
    // Build prefix list sorted by length descending so more specific prefixes match first
    const prefixEntries = [];
    for (const mod of Object.values(jsModules)) {
      for (const baseAttr of mod.baseAttributes) {
        prefixEntries.push({ baseAttr, mod });
      }
    }
    prefixEntries.sort((a, b) => b.baseAttr.length - a.baseAttr.length);

    // Match data-* attributes in HTML
    const attrRegex = /\b(data-(?:ulu-[a-z0-9-]+|grid(?:-item)?))\b/g;
    let match;
    while ((match = attrRegex.exec(html)) !== null) {
      const attr = match[1];
      const found = prefixEntries.find(
        entry => attr === entry.baseAttr || attr.startsWith(`${ entry.baseAttr }-`)
      );
      if (found) {
        if (!matchedByModule.has(found.mod.name)) {
          matchedByModule.set(found.mod.name, {
            module: found.mod,
            matchedAttributes: new Set()
          });
        }
        matchedByModule.get(found.mod.name).matchedAttributes.add(attr);
      }
    }
  }

  return Array.from(matchedByModule.values()).map(({ module: mod, matchedAttributes }) => ({
    name: mod.name,
    title: mod.title,
    category: mod.category,
    url: mod.url,
    initExport: mod.initExport,
    classExport: mod.classExport,
    publicExports: mod.publicExports,
    matchedAttributes: Array.from(matchedAttributes)
  }));
}

/**
 * Returns Sass namespace prefix metadata for an SCSS module
 * @param {String} section ("core" | "base" | "components" | "helpers")
 * @param {String} name Module slug (e.g. "modal", "typography")
 * @returns {Object}
 */
export function getScssPrefixInfo(section, name) {
  if (section === "components") {
    const fullPrefix = name === "components" ? "ulu.component" : `ulu.component-${ name }`;
    return {
      layerTag: "component-",
      fullPrefix,
      fullPrefixPattern: `${ fullPrefix }-*`,
      layerStylesheet: "component-styles",
      stylesCall: `${ fullPrefix }-styles()`,
      setCall: `${ fullPrefix }-set(( /* options */ ))`
    };
  }
  if (section === "base") {
    const fullPrefix = name === "base" ? "ulu.base" : `ulu.base-${ name }`;
    return {
      layerTag: "base-",
      fullPrefix,
      fullPrefixPattern: `${ fullPrefix }-*`,
      layerStylesheet: "base-styles",
      stylesCall: `${ fullPrefix }-styles()`,
      setCall: `${ fullPrefix }-set(( /* options */ ))`
    };
  }
  if (section === "helpers") {
    const fullPrefix = name === "helpers" ? "ulu.helper" : `ulu.helper-${ name }`;
    return {
      layerTag: "helper-",
      fullPrefix,
      fullPrefixPattern: `${ fullPrefix }-*`,
      layerStylesheet: "helper-styles",
      stylesCall: `${ fullPrefix }-styles()`,
      setCall: `${ fullPrefix }-set(( /* options */ ))`
    };
  }
  const fullPrefix = `ulu.${ name }`;
  return {
    layerTag: "ulu.*",
    fullPrefix,
    fullPrefixPattern: `${ fullPrefix }-*`,
    layerStylesheet: null,
    stylesCall: null,
    setCall: `${ fullPrefix }-set(( /* options */ ))`
  };
}

/**
 * Finds and parses an optional colocated .js.md prose file for an SCSS component (e.g. _modal.js.md)
 * @param {String} sourceFilePath
 * @returns {Object|null}
 */
export function getColocatedJsProseForFile(sourceFilePath) {
  if (!sourceFilePath) return null;
  const dir = path.dirname(sourceFilePath);
  const base = path.basename(sourceFilePath).replace(/\.(scss|js|demo\.html)$/, "");
  const cleanBase = base.replace(/^_/, "");

  const candidates = [
    path.join(dir, `${ base }.js.md`),
    path.join(dir, `_${ cleanBase }.js.md`),
    path.join(dir, `${ cleanBase }.js.md`)
  ];

  for (const candidate of candidates) {
    if (fs.existsSync(candidate)) {
      const raw = fs.readFileSync(candidate, "utf-8");
      return {
        filePath: candidate,
        ...parseFrontmatter(raw)
      };
    }
  }
  return null;
}

/**
 * Finds and parses a colocated .md prose file for a given SCSS or JS source file
 * @param {String} sourceFilePath
 * @returns {Object|null}
 */
export function getColocatedProseForFile(sourceFilePath) {
  if (!sourceFilePath) return null;
  const dir = path.dirname(sourceFilePath);
  const base = path.basename(sourceFilePath).replace(/\.(scss|js|demo\.html)$/, "");
  const cleanBase = base.replace(/^_/, "");

  const candidates = [
    path.join(dir, `${ base }.md`),
    path.join(dir, `_${ cleanBase }.md`),
    path.join(dir, `${ cleanBase }.md`)
  ];

  for (const candidate of candidates) {
    if (fs.existsSync(candidate)) {
      const raw = fs.readFileSync(candidate, "utf-8");
      return {
        filePath: candidate,
        ...parseFrontmatter(raw)
      };
    }
  }
  return null;
}

let cachedGraph = null;

/**
 * Builds (or returns cached) unified documentation graph connecting
 * SCSS components, JS modules, colocated .demo.html snippets, and colocated .md prose.
 * @param {Boolean} [forceRefresh=false]
 * @returns {Object}
 */
export function getDocGraph(forceRefresh = false) {
  if (cachedGraph && !forceRefresh) {
    return cachedGraph;
  }

  const jsModules = buildJsModulesIndex();
  const snippetsByName = {};
  const scssSnippetsByRelPath = {};
  const jsSnippetsByName = {};
  const scssProseByRelPath = {};
  const scssMetaByName = {};
  const scssMetaByRelPath = {};

  const extractScssHeaderDesc = (filePath) => {
    try {
      const content = fs.readFileSync(filePath, "utf-8");
      const match = content.match(/^\/\/\/\/\r?\n([\s\S]*?)\r?\n\/\/\/\//);
      if (!match) return "";
      const lines = match[1]
        .split(/\r?\n/)
        .map(l => l.replace(/^\/\/\/\s?/, "").trim())
        .filter(l => l && !l.startsWith("@"));
      return lines.join(" ").trim();
    } catch {
      return "";
    }
  };

  // Scan all files in lib/ for .demo.html and colocated .md files
  const walk = (dir) => {
    let results = [];
    if (!fs.existsSync(dir)) return results;
    for (const entry of fs.readdirSync(dir)) {
      const fullPath = path.join(dir, entry);
      const stat = fs.statSync(fullPath);
      if (stat.isDirectory()) {
        results = results.concat(walk(fullPath));
      } else {
        results.push(fullPath);
      }
    }
    return results;
  };

  const allLibFiles = walk(libDir);

  // 1. Index SCSS files and their colocated .md prose
  for (const filePath of allLibFiles) {
    if (filePath.startsWith(scssDir) && filePath.endsWith(".scss")) {
      const base = path.basename(filePath, ".scss");
      if (base === "_index") continue;
      const meta = getScssFileMeta(filePath);
      const prose = getColocatedProseForFile(filePath);
      meta.prose = prose;
      meta.filePath = filePath;
      meta.description = prose?.frontmatter?.intro || extractScssHeaderDesc(filePath);
      scssMetaByRelPath[meta.relPath] = meta;

      // Prefer components over core/base/helpers when looking up by short name
      if (!scssMetaByName[meta.name] || meta.section === "components") {
        scssMetaByName[meta.name] = meta;
      }
      if (prose) {
        scssProseByRelPath[meta.relPath] = prose;
        const explicitJs = [
          ...(prose.frontmatter?.relatedJs || []),
          ...(prose.frontmatter?.optionalJs || [])
        ];
        for (const jsName of explicitJs) {
          if (jsModules[jsName]) {
            jsModules[jsName].relatedScssNames.add(meta.name);
            const alreadyLinked = jsModules[jsName].usedInScss.some(u => u.url === meta.url);
            if (!alreadyLinked) {
              jsModules[jsName].usedInScss.push({
                name: meta.name,
                title: meta.title,
                url: meta.url,
                section: meta.section,
                subCategory: meta.subCategory,
                demos: []
              });
            }
          }
        }
      }
    }
  }

  // 2. Parse all .demo.html files
  const demoFiles = allLibFiles.filter(f => f.endsWith(".demo.html"));

  for (const filePath of demoFiles) {
    const content = fs.readFileSync(filePath, "utf-8");
    const isScss = filePath.startsWith(scssDir);
    const componentName = path.basename(filePath, ".demo.html").replace(/^_/, "");
    const scssMeta = isScss ? getScssFileMeta(filePath) : null;
    const siblingScssRelPath = scssMeta
      ? scssMeta.relPath.replace(/\.demo\.html$/, ".scss")
      : null;
    const fileProse = getColocatedProseForFile(filePath);

    const regex = /<!--\s*@ulu-demo([\s\S]*?)-->/g;
    let match;
    const demos = [];

    while ((match = regex.exec(content)) !== null) {
      const rawYaml = match[1];
      let metadata = {};
      try {
        metadata = yaml.parse(stripIndent(rawYaml)) || {};
      } catch (e) {
        console.error(`Error parsing YAML in ${ filePath }:`, e);
      }

      const startOfHtml = match.index + match[0].length;
      const nextMatchIndex = content.indexOf("<!-- @ulu-demo", startOfHtml);
      const htmlSnippet = nextMatchIndex !== -1
        ? content.substring(startOfHtml, nextMatchIndex).trim()
        : content.substring(startOfHtml).trim();

      const explicitJs = Array.isArray(metadata.relatedJs) ? metadata.relatedJs : [];
      const usedJs = detectJsModulesInHtml(htmlSnippet, jsModules, explicitJs);

      const demoObj = {
        ...metadata,
        html: htmlSnippet,
        usedJs,
        sourceType: isScss ? "scss" : "js",
        sourceComponent: componentName,
        sourceTitle: scssMeta ? scssMeta.title : formatTitle(componentName),
        sourceUrl: scssMeta ? scssMeta.url : null
      };

      demos.push(demoObj);

      // Link back to JS modules when an SCSS demo uses a JS behavior
      if (isScss && scssMeta && !demoObj.showcaseOnly) {
        for (const jsRef of usedJs) {
          const jsMod = jsModules[jsRef.name];
          if (!jsMod) continue;
          jsMod.relatedScssNames.add(scssMeta.name);
          let entry = jsMod.usedInScss.find(u => u.url === scssMeta.url);
          if (!entry) {
            entry = {
              name: scssMeta.name,
              title: scssMeta.title,
              url: scssMeta.url,
              section: scssMeta.section,
              subCategory: scssMeta.subCategory,
              demos: []
            };
            jsMod.usedInScss.push(entry);
          }
          entry.demos.push({
            title: demoObj.title || "Example",
            anchor: urlize(demoObj.title || "Example"),
            matchedAttributes: jsRef.matchedAttributes,
            demo: demoObj
          });
        }
      }
    }

    if (demos.length > 0) {
      if (isScss && siblingScssRelPath) {
        const pageDemos = demos.filter(d => !d.showcaseOnly);
        scssSnippetsByRelPath[siblingScssRelPath] = {
          meta: scssMeta,
          prose: fileProse,
          demos: pageDemos,
          allDemos: demos
        };
        // Only set snippetsByName if not already set by a component (components take priority over base/helpers/core)
        if (!snippetsByName[componentName] || scssMeta.section === "components") {
          snippetsByName[componentName] = pageDemos;
        } else {
          snippetsByName[componentName] = [...snippetsByName[componentName], ...pageDemos];
        }
      } else {
        jsSnippetsByName[componentName] = demos;
        if (!snippetsByName[componentName]) {
          snippetsByName[componentName] = demos;
        }
      }
    }
  }

  // 3. Also link any JS module frontmatter relatedScss to SCSS meta
  for (const jsMod of Object.values(jsModules)) {
    for (const scssName of jsMod.relatedScssNames) {
      const meta = scssMetaByName[scssName];
      if (meta && !jsMod.usedInScss.some(u => u.url === meta.url)) {
        jsMod.usedInScss.push({
          name: meta.name,
          title: meta.title,
          url: meta.url,
          section: meta.section,
          subCategory: meta.subCategory,
          demos: []
        });
      }
    }
  }

  cachedGraph = {
    jsModules,
    snippetsByName,
    scssSnippetsByRelPath,
    jsSnippetsByName,
    scssProseByRelPath,
    scssMetaByName,
    scssMetaByRelPath
  };

  return cachedGraph;
}

/**
 * Finds sibling SCSS modules across Core, Base, and Helpers for the same topic (e.g. typography, color, layout)
 * @param {Object} graph
 * @param {Object|null} scssMeta
 * @returns {Array<Object>}
 */
export function getRelatedScssLayers(graph, scssMeta) {
  if (!scssMeta || scssMeta.section === "components") return [];
  const topicName = scssMeta.name === "elements" ? "element" : scssMeta.name;
  const layerDefs = [
    { section: "core", label: "Core", names: [topicName] },
    { section: "base", label: "Base", names: [topicName, `${ topicName }s`] },
    { section: "helpers", label: "Helpers", names: [topicName] }
  ];

  const allMetas = Object.values(graph.scssMetaByRelPath);
  const found = [];

  for (const def of layerDefs) {
    const match = allMetas.find(m => m.section === def.section && def.names.includes(m.name));
    if (match) {
      found.push({
        section: def.section,
        label: def.label,
        title: match.title,
        url: match.url,
        isCurrent: match.url === scssMeta.url
      });
    }
  }

  return found.length > 1 ? found : [];
}

/**
 * Resolves the colocated demos, prose, and related JS modules for a SassDoc group page
 * @param {String} groupName
 * @param {Array<Object>} groupItems
 * @param {Object} options
 * @returns {Object} { demos, prose, jsProse, relatedJs, relatedLayers, scssMeta, prefixInfo, hasSetMixin, hasStylesMixin }
 */
export function getScssPageContext(groupName, groupItems = [], options = {}) {
  const graph = getDocGraph();
  const firstFile = groupItems?.[0]?.data?.file?.path;
  let relToScss = null;

  if (firstFile && options?.dir) {
    const absFile = path.resolve(options.dir, firstFile);
    relToScss = path.relative(scssDir, absFile).replace(/\\/g, "/");
  }

  const byPath = relToScss ? graph.scssSnippetsByRelPath[relToScss] : null;
  const demos = byPath ? byPath.demos : [];
  const prose = relToScss
    ? (graph.scssProseByRelPath[relToScss] || getColocatedProseForFile(path.join(scssDir, relToScss)))
    : null;
  const jsProse = relToScss
    ? getColocatedJsProseForFile(path.join(scssDir, relToScss))
    : null;
  const scssMeta = relToScss
    ? getScssFileMeta(path.join(scssDir, relToScss))
    : graph.scssMetaByName[groupName] || null;

  const prefixInfo = scssMeta
    ? getScssPrefixInfo(scssMeta.section, scssMeta.name)
    : getScssPrefixInfo("core", groupName);

  const relatedLayers = getRelatedScssLayers(graph, scssMeta);

  const hasSetMixin = groupItems.some(item => item?.data?.context?.type === "mixin" && item?.data?.context?.name === "set");
  const hasStylesMixin = groupItems.some(item => item?.data?.context?.type === "mixin" && item?.data?.context?.name === "styles");

  // Collect all unique JS modules used across demos + explicit frontmatter relatedJs/optionalJs + JS modules linking here
  const relatedJsMap = new Map();
  const optionalJsSet = new Set(prose?.frontmatter?.optionalJs || []);

  const toJsEntry = (mod, matchedAttrs, isOptional = false) => ({
    name: mod.name,
    title: mod.title,
    category: mod.category,
    url: mod.url,
    isDeclarative: Boolean(mod.initExport),
    isOptional: Boolean(isOptional || optionalJsSet.has(mod.name)),
    initExport: mod.initExport,
    classExport: mod.classExport,
    setDefaultsExport: mod.setDefaultsExport,
    publicExports: mod.publicExports,
    knownAttributes: [...(mod.knownAttributes || [])],
    matchedAttributes: [...(matchedAttrs || mod.baseAttributes || [])]
  });

  const explicitRelatedJs = prose?.frontmatter?.relatedJs || [];
  for (const jsName of explicitRelatedJs) {
    const mod = graph.jsModules[jsName];
    if (mod) {
      relatedJsMap.set(mod.name, toJsEntry(mod, null, false));
    }
  }

  for (const jsName of optionalJsSet) {
    const mod = graph.jsModules[jsName];
    if (mod && !relatedJsMap.has(mod.name)) {
      relatedJsMap.set(mod.name, toJsEntry(mod, null, true));
    }
  }

  for (const demo of demos) {
    for (const jsRef of demo.usedJs || []) {
      const mod = graph.jsModules[jsRef.name];
      if (!relatedJsMap.has(jsRef.name)) {
        relatedJsMap.set(jsRef.name, mod ? toJsEntry(mod, jsRef.matchedAttributes, optionalJsSet.has(jsRef.name)) : {
          ...jsRef,
          isDeclarative: Boolean(jsRef.initExport),
          isOptional: optionalJsSet.has(jsRef.name),
          knownAttributes: [...(jsRef.matchedAttributes || [])],
          matchedAttributes: [...(jsRef.matchedAttributes || [])]
        });
      } else {
        const existing = relatedJsMap.get(jsRef.name);
        const mergedAttrs = new Set([...existing.matchedAttributes, ...(jsRef.matchedAttributes || [])]);
        existing.matchedAttributes = Array.from(mergedAttrs);
      }
    }
  }

  // Also check if any JS module explicitly declared relatedScss for this component
  if (scssMeta && scssMeta.section === "components") {
    for (const mod of Object.values(graph.jsModules)) {
      if (mod.relatedScssNames.has(groupName) && !relatedJsMap.has(mod.name)) {
        relatedJsMap.set(mod.name, toJsEntry(mod, null, optionalJsSet.has(mod.name)));
      }
    }
  }

  return {
    demos,
    prose,
    jsProse,
    relatedJs: Array.from(relatedJsMap.values()),
    relatedLayers,
    scssMeta,
    prefixInfo,
    hasSetMixin,
    hasStylesMixin
  };
}

/**
 * Resolves the colocated demos, prose, public exports, and related SCSS components for a JS module page
 * @param {String} moduleName
 * @returns {Object} { jsModule, demos, prose, usedInScss }
 */
export function getJsPageContext(moduleName) {
  const graph = getDocGraph();
  const baseKey = path.basename(moduleName);
  const jsModule = graph.jsModules[moduleName] || graph.jsModules[baseKey] || null;
  const prose = jsModule?.prose || null;
  const usedInScss = jsModule?.usedInScss || [];

  // 1. Prefer dedicated JS demos in lib/js/**/*.demo.html
  let demos = graph.jsSnippetsByName[baseKey] || [];

  // 2. If no dedicated JS demo file, pull in SCSS component demos that showcase this JS module
  if (demos.length === 0 && usedInScss.length > 0) {
    const collected = [];
    for (const scssEntry of usedInScss) {
      for (const d of scssEntry.demos) {
        collected.push({
          ...d.demo,
          fromScssComponent: {
            name: scssEntry.name,
            title: scssEntry.title,
            url: scssEntry.url
          }
        });
      }
    }
    demos = collected;
  }

  return {
    jsModule,
    demos,
    prose,
    usedInScss
  };
}

let modalCount = 0;

/**
 * Renders a single demo item with optional JS behavior badges and source component links
 * @param {Object} demo
 * @param {String} defaultTitle
 * @param {Object} [options={}]
 * @returns {String}
 */
export function renderDemoItem(demo, defaultTitle, options = {}) {
  const { showJsBadges = true, showScssSource = false, defaultJsNames = [] } = options;
  const isFullscreen = demo.previewMode === "fullscreen" || demo.fullscreen;
  const isNoContainer = demo.noContainer || demo.nocontainer;
  const modalId = `demo-modal-${ ++modalCount }`;
  const modalTitle = `${ demo.title || defaultTitle } Demo`;
  const componentHtml = when(demo.wrapperClass, c => `<div class="${ c }">\n${ demo.html }\n</div>`, demo.html);

  const defaultJsSet = new Set(defaultJsNames);
  const usedJs = (demo.usedJs || []).filter(js => defaultJsSet.size === 0 || !defaultJsSet.has(js.name));
  let metaBadgesMarkup = "";

  if ((showJsBadges && usedJs.length > 0) || (showScssSource && demo.fromScssComponent)) {
    const pills = [];
    if (showScssSource && demo.fromScssComponent) {
      pills.push(
        `<span class="api-docs__demo-pill"><span class="api-docs__demo-pill-label">Styles:</span> <a href="${ demo.fromScssComponent.url }">${ demo.fromScssComponent.title }</a></span>`
      );
    }
    if (showJsBadges && usedJs.length > 0) {
      for (const js of usedJs) {
        const exportHint = js.initExport ? ` <code>${ js.initExport }()</code>` : (js.classExport ? ` <code>${ js.classExport }</code>` : "");
        pills.push(
          `<span class="api-docs__demo-pill"><span class="api-docs__demo-pill-label">Also uses JS:</span> <a href="${ js.url }">${ js.title }</a>${ exportHint }</span>`
        );
      }
    }
    metaBadgesMarkup = `<div class="api-docs__demo-meta">${ pills.join("") }</div>`;
  }

  const titleAndDesc = [
    `<div class="api-docs__demo-header">`,
    `<h3 class="h3 api-docs__demo-title" id="${ urlize(demo.title || "Example") }">${ demo.title || "Example" }</h3>`,
    metaBadgesMarkup,
    `</div>`,
    demo.description ? `<p class="api-docs__demo-desc">${ renderInlineMarkdown(demo.description) }</p>` : ""
  ].filter(Boolean).join("\n");

  const safeLiveHtml = componentHtml
    .split("\n")
    .filter(line => line.trim() !== "")
    .join("\n");

  const modalConfigAttr = escapeHtml(JSON.stringify({ title: modalTitle, size: "fullscreen" }));

  if (isNoContainer) {
    return [
      `<div class="api-docs__demo">`,
      `<div class="container-small-fit">`,
      titleAndDesc,
      `</div>`,
      `<div class="api-docs__demo-unconstrained" data-toc-exclude>`,
      when(isFullscreen, () => `<div class="container-small-fit"><button class="button" data-ulu-dialog-trigger="${ modalId }"><span class="button__icon fas fa-expand" aria-hidden="true"></span><span>View Fullscreen Demo</span></button></div>`, safeLiveHtml),
      `</div>`,
      `<div class="container-small-fit">`,
      `{% CodePreview "html", { preview: false } %}`,
      componentHtml,
      `{% endCodePreview %}`,
      `</div>`,
      when(isFullscreen, () => `<div id="${ modalId }" data-ulu-modal-builder="${ modalConfigAttr }" hidden>\n${ safeLiveHtml }\n</div>`),
      `</div>`
    ].filter(Boolean).join("\n");
  }

  return [
    `<div class="api-docs__demo container-small-fit">`,
    titleAndDesc,
    `{% CodePreview %}`,
    when(isFullscreen, () => `<div><button class="button" data-ulu-dialog-trigger="${ modalId }"><span class="button__icon fas fa-expand" aria-hidden="true"></span><span>View Fullscreen Demo</span></button></div>`, componentHtml),
    `{% endCodePreview %}`,
    when(isFullscreen, () => `<div id="${ modalId }" data-ulu-modal-builder="${ modalConfigAttr }" hidden>\n${ safeLiveHtml }\n</div>`),
    `</div>`
  ].filter(Boolean).join("\n");
}

/**
 * Renders a compact jump bar when a page has multiple demos
 * @param {Array<Object>} demos
 * @returns {String}
 */
export function renderDemoJumpNav(demos = []) {
  if (!demos || demos.length <= 1) return "";
  const links = demos.map(d => {
    const title = d.title || "Example";
    const id = urlize(title);
    return `<a class="api-docs__demo-nav-link" href="#${ id }">${ title }</a>`;
  }).join("");

  return [
    `<div class="container-small-fit" data-toc-exclude>`,
    `<nav class="api-docs__demo-nav" aria-label="Examples navigation">`,
    `<span class="api-docs__demo-nav-label">Examples:</span>`,
    `<div class="api-docs__demo-nav-links">${ links }</div>`,
    `</nav>`,
    `</div>`
  ].join("\n");
}

/**
 * Renders the inline "Jump" popover button for the sticky tabs/header bar
 * @returns {String}
 */
export function renderJumpPopover() {
  return [
    `<div class="api-docs__jump" data-docs-toc data-docs-toc-placement="bottom-end" hidden>`,
    `<button type="button" class="button button--small button--transparent api-docs__jump-btn" data-docs-toc-trigger aria-label="Jump to section">`,
    `<span>Jump</span>`,
    `<span class="css-icon css-icon--angle-down" aria-hidden="true"></span>`,
    `</button>`,
    `<div class="popover page-toc-popover" data-docs-toc-popover>`,
    `<div class="popover__inner page-toc">`,
    `<div class="type-small type-bold margin-bottom-small">Jump To</div>`,
    `<nav class="toc" data-docs-toc-nav></nav>`,
    `</div>`,
    `</div>`,
    `</div>`
  ].join("\n");
}

/**
 * Renders the compact page header metadata for an SCSS page:
 * - Full monospace module prefix tag (e.g. ulu.component-modal-*, ulu.base-typography-*)
 * - Concise JS status (Uses JS / Optional JS / CSS only)
 * - Automatic sibling layer cross-links (Core · Base · Helpers) when a topic spans multiple layers
 * @param {Object} scssMeta
 * @param {Object} prefixInfo
 * @param {Array<Object>} relatedJs
 * @param {Array<Object>} [relatedLayers=[]]
 * @returns {String}
 */
export function renderScssHeaderMeta(scssMeta, prefixInfo, relatedJs = [], relatedLayers = [], moduleMeta = null) {
  const parts = [];
  const statusTag = moduleMeta ? renderStatusHeaderTag(moduleMeta) : "";
  if (statusTag) {
    parts.push(statusTag);
  }
  if (prefixInfo?.fullPrefixPattern) {
    parts.push(`<span class="tag tag--small tag--subtle api-docs__prefix-tag" title="Sass module prefix"><code>${ prefixInfo.fullPrefixPattern }</code></span>`);
  }

  const primaryDeclarative = relatedJs.filter(js => js.isDeclarative && !js.isOptional);
  const optionalJs = relatedJs.filter(js => js.isOptional);
  const programmaticOnly = relatedJs.filter(js => !js.isDeclarative && !js.isOptional);

  if (primaryDeclarative.length > 0) {
    const links = primaryDeclarative.map(js => `<a href="${ js.url }">${ js.title }</a>`).join(", ");
    parts.push(`<span class="api-docs__needs-js"><span class="api-docs__meta-label">Uses JS:</span> ${ links }</span>`);
  } else if (optionalJs.length > 0) {
    const links = optionalJs.map(js => `<a href="${ js.url }">${ js.title }</a>`).join(", ");
    parts.push(`<span class="api-docs__needs-js"><span class="api-docs__meta-label">Optional JS:</span> ${ links }</span>`);
  } else if (programmaticOnly.length > 0) {
    const links = programmaticOnly.map(js => `<a href="${ js.url }">${ js.title }</a>`).join(", ");
    parts.push(`<span class="api-docs__needs-js"><span class="api-docs__meta-label">JS API:</span> ${ links }</span>`);
  } else if (scssMeta && scssMeta.section !== "core") {
    parts.push(`<span class="api-docs__needs-js api-docs__needs-js--css-only">CSS only</span>`);
  }

  if (relatedLayers && relatedLayers.length > 1) {
    const layerLinks = relatedLayers.map(layer =>
      layer.isCurrent
        ? `<strong class="api-docs__layer-current">${ layer.label }</strong>`
        : `<a href="${ layer.url }">${ layer.label }</a>`
    ).join(` <span class="api-docs__layer-sep" aria-hidden="true">&middot;</span> `);
    parts.push(`<span class="api-docs__related-layers"><span class="api-docs__meta-label">Layers:</span> ${ layerLinks }</span>`);
  }

  if (parts.length === 0) return "";
  return [
    `<div class="api-docs__meta-strip" data-toc-exclude>`,
    ...parts,
    `</div>`
  ].join("\n");
}

/**
 * Generates a compact "Quick Setup" block (Styles / Script / Config) from doc-graph data.
 * Can render inside a collapsible <details> (default for Demo tabs) or open (for Core Overview tabs).
 * @param {Object} context { groupName, scssMeta, prefixInfo, relatedJs, hasSetMixin, hasStylesMixin, collapsible }
 * @returns {String}
 */
export function renderScssSetupBlock({
  groupName,
  scssMeta,
  prefixInfo,
  relatedJs = [],
  hasSetMixin = false,
  hasStylesMixin = false,
  collapsible = true
}) {
  const isCore = scssMeta?.section === "core";
  const declarativeJs = relatedJs.filter(j => j.isDeclarative && !j.isOptional);
  const optionalDeclarativeJs = relatedJs.filter(j => j.isDeclarative && j.isOptional);
  const snippetJs = declarativeJs.length > 0 ? declarativeJs : optionalDeclarativeJs;
  const isOptionalScript = declarativeJs.length === 0 && optionalDeclarativeJs.length > 0;

  // 1. Styles
  let stylesHtml = "";
  if (isCore) {
    stylesHtml = `<p class="no-margin type-small type-light">Core module — provides configuration, functions, and mixins and never outputs CSS on its own.</p>`;
  } else if (prefixInfo?.stylesCall) {
    const sheetNote = prefixInfo.layerStylesheet
      ? `<p class="type-small type-light no-margin-top margin-bottom-small">Included automatically in <code>stylesheets/full</code> and <code>stylesheets/${ prefixInfo.layerStylesheet }</code>. For standalone output:</p>`
      : "";
    stylesHtml = [
      sheetNote,
      `{% renderTemplate "md" %}`,
      "```scss",
      `@use "@ulu/frontend/scss" as ulu;`,
      `@include ${ prefixInfo.stylesCall };`,
      "```",
      `{% endrenderTemplate %}`
    ].filter(Boolean).join("\n");
  }

  // 2. Script (only rendered when declarative JS exists)
  let scriptRowHtml = "";
  if (snippetJs.length > 0) {
    const importNames = snippetJs.map(j => j.initExport).filter(Boolean);
    const callLines = snippetJs.map(j => `${ j.initExport }();`);
    const scriptLabel = isOptionalScript ? "Script (Optional)" : "Script";
    const scriptContent = [
      `{% renderTemplate "md" %}`,
      "```js",
      `import { ${ importNames.join(", ") } } from "@ulu/frontend";`,
      ...callLines,
      "```",
      `{% endrenderTemplate %}`,
      `<p class="type-small type-light no-margin-bottom margin-top-small">See the <a href="#tab-${ groupName }-js">JS</a> tab for attributes, options, and programmatic APIs.</p>`
    ].join("\n");

    scriptRowHtml = [
      `<div class="panel__row">`,
      `<h3 class="h6 no-margin-top margin-bottom-small">${ scriptLabel }</h3>`,
      scriptContent,
      `</div>`
    ].join("\n");
  }

  // 3. Config
  let configHtml = "";
  if (hasSetMixin && prefixInfo?.setCall) {
    configHtml = [
      `{% renderTemplate "md" %}`,
      "```scss",
      `@include ${ prefixInfo.setCall };`,
      "```",
      `{% endrenderTemplate %}`,
      `<p class="type-small type-light no-margin-bottom margin-top-small">See the <a href="#tab-${ groupName }-api">Sass API</a> tab for all available options.</p>`
    ].join("\n");
  } else if (!hasStylesMixin && !isCore) {
    configHtml = `<p class="no-margin type-small type-light">No module-specific configuration; inherits defaults from <a href="/scss/core/">Core</a>.</p>`;
  } else {
    configHtml = `<p class="no-margin type-small type-light">Inherits defaults from <a href="/scss/core/">Core</a>. See the <a href="#tab-${ groupName }-api">Sass API</a> tab for available mixins and functions.</p>`;
  }

  const panelHtml = [
    `<div class="panel api-docs__setup-panel">`,
    `<div class="panel__row">`,
    `<h3 class="h6 no-margin-top margin-bottom-small">Styles</h3>`,
    stylesHtml,
    `</div>`,
    scriptRowHtml,
    `<div class="panel__row">`,
    `<h3 class="h6 no-margin-top margin-bottom-small">Config</h3>`,
    configHtml,
    `</div>`,
    `</div>`
  ].filter(Boolean).join("\n");

  if (!collapsible) {
    return [
      `<section class="api-docs__setup">`,
      `<h2 class="h3 no-margin-top" id="setup">Setup</h2>`,
      panelHtml,
      `</section>`
    ].join("\n");
  }

  const summaryHints = [];
  if (prefixInfo?.stylesCall) {
    summaryHints.push(`<code>${ prefixInfo.stylesCall }</code>`);
  } else if (hasSetMixin && prefixInfo?.setCall) {
    summaryHints.push(`<code>${ prefixInfo.fullPrefix }-set()</code>`);
  }
  if (snippetJs.length > 0) {
    summaryHints.push(snippetJs.map(j => `<code>${ j.initExport }()</code>`).join(" "));
  }
  const hintMarkup = summaryHints.length > 0
    ? `<span class="api-docs__quick-setup-hints type-small type-light">${ summaryHints.join(" &middot; ") }</span>`
    : "";

  return [
    `<div class="container-small-fit api-docs__quick-setup-wrap" data-toc-exclude>`,
    `<details class="accordion api-docs__quick-setup">`,
    `<summary class="accordion__summary">`,
    `<span class="api-docs__quick-setup-title"><strong>Quick Setup</strong>${ hintMarkup }</span>`,
    `<span class="accordion__icon css-icon css-icon--angle-right-to-down" aria-hidden="true"></span>`,
    `</summary>`,
    `<div class="accordion__content">`,
    panelHtml,
    `</div>`,
    `</details>`,
    `</div>`
  ].join("\n");
}

/**
 * Renders the "JS" tab content for a component page (optional _<name>.js.md prose + declarative init, programmatic alternatives, attribute table, full JS API links)
 * @param {Array<Object>} relatedJs
 * @param {Object|null} jsProse
 * @param {String} [extraProseContent=""]
 * @returns {String}
 */
export function renderScssJsTab(relatedJs = [], jsProse = null, extraProseContent = "") {
  const sections = [];

  const combinedProse = [jsProse?.content, extraProseContent].filter(Boolean).join("\n\n");
  if (combinedProse) {
    sections.push([
      `<div class="api-docs__prose wysiwyg">`,
      `{% renderTemplate "md" %}`,
      combinedProse,
      `{% endrenderTemplate %}`,
      `</div>`
    ].join("\n"));
  }

  if (relatedJs.length > 0) {
    const declarativeMods = relatedJs.filter(j => j.isDeclarative);
    const programmaticMods = relatedJs.filter(j => !j.isDeclarative && j.classExport);

    if (declarativeMods.length > 0) {
      const importNames = declarativeMods.map(j => j.initExport).filter(Boolean);
      const callLines = declarativeMods.map(j => `${ j.initExport }();`);

      sections.push([
        `<section class="margin-bottom-large">`,
        `<h2 class="h3 no-margin-top" id="js-init">Declarative Initialization</h2>`,
        `{% renderTemplate "md" %}`,
        "```js",
        `import { ${ importNames.join(", ") } } from "@ulu/frontend";`,
        ...callLines,
        "```",
        `{% endrenderTemplate %}`,
        `</section>`
      ].join("\n"));
    }

    if (programmaticMods.length > 0) {
      const items = programmaticMods.map(j =>
        `<li><code>new ${ j.classExport }(element, options)</code> &mdash; <a href="${ j.url }"><strong>${ j.title } JS API &rarr;</strong></a></li>`
      ).join("\n");
      sections.push([
        `<section class="margin-bottom-large">`,
        `<h2 class="h3 no-margin-top" id="js-programmatic">Programmatic API</h2>`,
        `<p class="type-small type-light">For custom or dynamic JavaScript control instead of declarative HTML attributes:</p>`,
        `<ul class="unordered-list">${ items }</ul>`,
        `</section>`
      ].join("\n"));
    }

    // Attribute table
    const attrRows = [];
    for (const js of relatedJs) {
      const attrs = js.matchedAttributes?.length > 0 ? js.matchedAttributes : (js.knownAttributes || []);
      for (const attr of attrs) {
        attrRows.push(`<tr><td><code>${ attr }</code></td><td><a href="${ js.url }">${ js.title }</a></td></tr>`);
      }
    }
    if (attrRows.length > 0) {
      sections.push([
        `<section class="margin-bottom-large">`,
        `<h2 class="h3 no-margin-top" id="js-attributes">HTML Attributes</h2>`,
        `<div class="table-scroller">`,
        `<table class="data-table">`,
        `<thead><tr><th>Attribute</th><th>Module</th></tr></thead>`,
        `<tbody>${ attrRows.join("\n") }</tbody>`,
        `</table>`,
        `</div>`,
        `</section>`
      ].join("\n"));
    }

    // Options / full JS API links
    const optionItems = relatedJs.map(js => {
      const extras = [
        js.setDefaultsExport ? `override defaults with <code>${ js.setDefaultsExport }(options)</code>` : "",
        (js.initExport && js.classExport) ? `or instantiate <code>new ${ js.classExport }()</code> directly` : ""
      ].filter(Boolean).join(", ");
      return `<li><a href="${ js.url }"><strong>${ js.title } JS API &rarr;</strong></a>${ extras ? ` <span class="type-small type-light">(${ extras })</span>` : "" }</li>`;
    }).join("\n");

    sections.push([
      `<section>`,
      `<h2 class="h3 no-margin-top" id="js-options">Options &amp; Full JS API</h2>`,
      `<ul class="unordered-list">${ optionItems }</ul>`,
      `</section>`
    ].join("\n"));
  }

  return `<div class="api-docs__js-tab container-small-fit">\n${ sections.join("\n") }\n</div>`;
}

/**
 * Renders a compact 1-line header metadata chip row for an SCSS page
 * @param {Array<Object>} relatedJs
 * @returns {String}
 */
export function renderScssHeaderChips(relatedJs = []) {
  if (!relatedJs || relatedJs.length === 0) return "";
  const chips = relatedJs.map(js => {
    const attr = (js.matchedAttributes || [])[0];
    const exportName = js.initExport ? `${ js.initExport }()` : (js.classExport || "");
    return `<a href="${ js.url }" class="button button--chip api-docs__chip"><strong>${ js.title }</strong>${ attr ? ` <code>${ attr }</code>` : "" }${ exportName ? ` <span class="api-docs__chip-muted">&rarr; <code>${ exportName }</code></span>` : "" }</a>`;
  }).join("");

  return [
    `<div class="api-docs__meta-strip" data-toc-exclude>`,
    `<span class="api-docs__meta-label">JS Behavior:</span>`,
    chips,
    `</div>`
  ].join("\n");
}

/**
 * Renders a compact 1-line header metadata chip row for a JS module page
 * @param {Object} jsModule
 * @param {Array<Object>} usedInScss
 * @returns {String}
 */
export function renderJsHeaderChips(jsModule, usedInScss = [], moduleMeta = null) {
  if (!jsModule) return "";

  const statusTag = moduleMeta ? renderStatusHeaderTag(moduleMeta) : "";
  let tierChip = "";
  if (jsModule.category === "ui") {
    tierChip = jsModule.isDeclarative
      ? `<span class="tag tag--accent tag--small api-docs__tier-tag"><span class="fas fa-bolt" aria-hidden="true"></span> Declarative <code>init()</code></span>`
      : `<span class="tag tag--subtle tag--small api-docs__tier-tag"><span class="fas fa-cube" aria-hidden="true"></span> Programmatic Class</span>`;
  } else if (jsModule.category === "core") {
    tierChip = `<span class="tag tag--subtle tag--small api-docs__tier-tag"><span class="fas fa-cogs" aria-hidden="true"></span> Core System</span>`;
  } else if (jsModule.category === "utils") {
    tierChip = `<span class="tag tag--subtle tag--small api-docs__tier-tag"><span class="fas fa-wrench" aria-hidden="true"></span> Utility</span>`;
  }

  const primaryExport = jsModule.initExport
    ? `${ jsModule.initExport }()`
    : (jsModule.classExport || jsModule.publicExports?.[0] || "");

  const scssLinks = (usedInScss || []).map(s =>
    `<a href="${ s.url }">${ s.title }</a>`
  ).join(", ");
  const stylesForThis = scssLinks
    ? `<span class="api-docs__styles-link"><span class="api-docs__meta-label">Styles:</span> ${ scssLinks }</span>`
    : "";

  if (!statusTag && !tierChip && !primaryExport && !stylesForThis) return "";

  return [
    `<div class="api-docs__meta-strip" data-toc-exclude>`,
    statusTag,
    tierChip,
    primaryExport ? `<span class="tag tag--small tag--subtle api-docs__prefix-tag"><code>${ primaryExport }</code></span>` : "",
    stylesForThis,
    `</div>`
  ].filter(Boolean).join("\n");
}

/**
 * Renders the "Interactive Behaviors" bridge callout for an SCSS component page
 * @param {Array<Object>} relatedJs
 * @returns {String}
 */
export function renderScssBehaviorBridge(relatedJs = []) {
  if (!relatedJs || relatedJs.length === 0) return "";

  const initImports = relatedJs
    .map(j => j.initExport || j.classExport)
    .filter(Boolean);

  const importSnippet = initImports.length > 0
    ? `<code>import { ${ initImports.join(", ") } } from "@ulu/frontend";</code>`
    : "";

  const itemsHtml = relatedJs.map(js => {
    const attrs = (js.matchedAttributes || []).map(a => `<code>${ a }</code>`).join(", ");
    const exportCode = js.initExport
      ? `<code>${ js.initExport }()</code>`
      : (js.classExport ? `<code>new ${ js.classExport }()</code>` : "");
    return [
      `<li class="api-docs__bridge-item">`,
      `<a href="${ js.url }" class="api-docs__bridge-link"><strong>${ js.title }</strong> (<code>${ js.name }</code>)</a>`,
      attrs ? `<span class="api-docs__bridge-detail">Attributes: ${ attrs }</span>` : "",
      exportCode ? `<span class="api-docs__bridge-detail">Entry: ${ exportCode }</span>` : "",
      `</li>`
    ].filter(Boolean).join(" ");
  }).join("\n");

  return [
    `<div class="api-docs__bridge callout crop-margins" data-toc-exclude>`,
    `<div class="rail rail--justified api-docs__bridge-rail">`,
    `<div class="rail__item"><strong>Paired JavaScript Behaviors</strong></div>`,
    importSnippet ? `<div class="rail__item api-docs__bridge-import">${ importSnippet }</div>` : "",
    `</div>`,
    `<p class="type-small">In <code>@ulu/frontend</code>, SCSS classes define visual presentation while reusable JavaScript modules attach interactive behavior via <code>data-ulu-*</code> attributes:</p>`,
    `<ul class="api-docs__bridge-list">`,
    itemsHtml,
    `</ul>`,
    `</div>`
  ].filter(Boolean).join("\n");
}

/**
 * Renders the "Module Contract & Usage" bridge callout for a JS module page
 * @param {Object} jsModule
 * @param {Array<Object>} usedInScss
 * @returns {String}
 */
export function renderJsModuleBridge(jsModule, usedInScss = []) {
  if (!jsModule) return "";

  const hasExports = jsModule.publicExports && jsModule.publicExports.length > 0;
  const primaryExports = jsModule.initExport
    ? [jsModule.initExport]
    : [jsModule.classExport, jsModule.setDefaultsExport, jsModule.defaultsExport].filter(Boolean);
  const importList = primaryExports.length > 0 ? primaryExports : (jsModule.publicExports || []).slice(0, 3);

  const importCode = importList.length > 0
    ? `import { ${ importList.join(", ") } } from "@ulu/frontend";`
    : null;

  const primarySet = new Set(importList);
  const secondaryExports = (jsModule.exports || []).filter(e => !primarySet.has(e.publicName));

  const formatExportItem = (e) => {
    if (e.internalName !== e.publicName) {
      return `<code>${ e.publicName }</code> <span class="type-small type-light">(alias for <code>${ e.internalName }</code>)</span>`;
    }
    return `<code>${ e.publicName }</code>`;
  };

  const primaryExportsMarkup = hasExports
    ? (jsModule.exports || [])
        .filter(e => primarySet.has(e.publicName))
        .map(formatExportItem)
        .join(", ")
    : "";

  const secondaryExportsMarkup = secondaryExports.length > 0
    ? secondaryExports.map(formatExportItem).join(", ")
    : "";

  const attrsMarkup = jsModule.knownAttributes && jsModule.knownAttributes.length > 0
    ? jsModule.knownAttributes.map(a => `<code>${ a }</code>`).join(", ")
    : "";

  const scssLinksMarkup = usedInScss && usedInScss.length > 0
    ? usedInScss.map(s => `<a href="${ s.url }"><strong>${ s.title }</strong></a>`).join(", ")
    : "";

  if (!importCode && !attrsMarkup && !scssLinksMarkup) return "";

  let headerTitle = "Module Usage &amp; Exports";
  let usageLine = "";

  if (jsModule.initExport) {
    headerTitle = "Quick Start &mdash; Declarative Setup";
    usageLine = `<li class="api-docs__bridge-item"><strong>1-Line Setup:</strong> <span>Call <code>${ jsModule.initExport }()</code> once at startup. Any matching HTML elements (including dynamic content via <code>pageModified</code>) are bound automatically.</span></li>`;
  } else if (jsModule.category === "ui" && jsModule.classExport) {
    headerTitle = "Programmatic Class Usage";
    usageLine = `<li class="api-docs__bridge-item"><strong>Direct Instantiation:</strong> <span>Instantiate <code>new ${ jsModule.classExport }(...)</code> for custom or programmatic integrations.</span></li>`;
  }

  const optionalHelpers = [
    jsModule.setDefaultsExport ? `<code>${ jsModule.setDefaultsExport }(options)</code> <span class="type-small type-light">(override module defaults)</span>` : "",
    (jsModule.initExport && jsModule.classExport) ? `<code>new ${ jsModule.classExport }(...)</code> <span class="type-small type-light">(underlying class)</span>` : ""
  ].filter(Boolean).join(", ");

  const advancedAccordion = secondaryExportsMarkup
    ? [
        `<details class="accordion accordion--transparent api-docs__bridge-details">`,
        `<summary class="accordion__summary type-small">`,
        `<span>Advanced &amp; Internal Package Exports (${ secondaryExports.length })</span>`,
        `<span class="accordion__icon css-icon css-icon--angle-right-to-down" aria-hidden="true"></span>`,
        `</summary>`,
        `<div class="accordion__content type-small">`,
        secondaryExportsMarkup,
        `</div>`,
        `</details>`
      ].join("\n")
    : "";

  return [
    `<div class="api-docs__bridge callout crop-margins" data-toc-exclude>`,
    `<div class="rail rail--justified api-docs__bridge-rail">`,
    `<div class="rail__item"><strong>${ headerTitle }</strong></div>`,
    importCode ? `<div class="rail__item api-docs__bridge-import"><code>${ importCode }</code></div>` : "",
    `</div>`,
    `<ul class="api-docs__bridge-list">`,
    usageLine,
    (!jsModule.initExport && primaryExportsMarkup) ? `<li class="api-docs__bridge-item"><strong>Primary Exports:</strong> <span>${ primaryExportsMarkup }</span></li>` : "",
    attrsMarkup ? `<li class="api-docs__bridge-item"><strong>HTML Attributes:</strong> <span>${ attrsMarkup }</span></li>` : "",
    optionalHelpers ? `<li class="api-docs__bridge-item"><strong>Customization &amp; Classes:</strong> <span>${ optionalHelpers }</span></li>` : "",
    scssLinksMarkup ? `<li class="api-docs__bridge-item"><strong>Paired SCSS Components:</strong> <span>${ scssLinksMarkup }</span></li>` : "",
    `</ul>`,
    advancedAccordion,
    `</div>`
  ].filter(Boolean).join("\n");
}

/**
 * Builds the structured JavaScript module catalog for /javascript/ and category landing pages
 * @returns {Object}
 */
export function getJsCatalog() {
  const graph = getDocGraph();

  // Deduplicate modules (since ui/dialog and utils/dialog both exist in graph.jsModules)
  const seenUrls = new Set();
  const allModules = [];
  for (const mod of Object.values(graph.jsModules)) {
    if (!seenUrls.has(mod.url)) {
      seenUrls.add(mod.url);
      allModules.push({
        ...mod,
        formattedDesc: renderInlineMarkdown(mod.description || ""),
        primaryExport: mod.initExport
          ? `${ mod.initExport }()`
          : (mod.classExport ? `new ${ mod.classExport }()` : (mod.publicExports[0] || ""))
      });
    }
  }

  allModules.sort((a, b) => a.title.localeCompare(b.title));

  const declarativeUi = allModules.filter(m => m.category === "ui" && m.isDeclarative);
  const programmaticUi = allModules.filter(m => m.category === "ui" && !m.isDeclarative);
  const coreModules = allModules.filter(m => m.category === "core");
  const utilsModules = allModules.filter(m => m.category === "utils");

  return {
    declarativeUi,
    programmaticUi,
    uiModules: allModules.filter(m => m.category === "ui"),
    coreModules,
    utilsModules,
    allModules
  };
}

/**
 * Renders the rich category index page markup for /javascript/ui/, /javascript/core/, and /javascript/utils/
 * @param {String} category ("ui" | "core" | "utils")
 * @returns {Object} { title, lead, bodyHtml }
 */
export function renderJsCategoryIndex(category) {
  const catalog = getJsCatalog();

  const renderModulePanel = (mod) => {
    const tierBadge = mod.category === "ui"
      ? (mod.isDeclarative
          ? `<span class="tag tag--accent tag--small"><span class="fas fa-bolt" aria-hidden="true"></span> Declarative <code>init()</code></span>`
          : `<span class="tag tag--subtle tag--small"><span class="fas fa-cube" aria-hidden="true"></span> Programmatic Class</span>`)
      : (mod.category === "core"
          ? `<span class="tag tag--subtle tag--small"><span class="fas fa-cogs" aria-hidden="true"></span> Core</span>`
          : `<span class="tag tag--subtle tag--small"><span class="fas fa-wrench" aria-hidden="true"></span> Utility</span>`);

    const attrs = (mod.knownAttributes || []).slice(0, 3).map(a => `<code>${ a }</code>`).join(", ");
    const scssLinks = (mod.usedInScss || []).map(s => `<a href="${ s.url }"><strong>${ s.title }</strong></a>`).join(", ");
    const primaryImport = mod.initExport
      ? mod.initExport
      : (mod.classExport || mod.publicExports[0] || "");

    return [
      `<div class="panel panel--docs-card js-catalog-card">`,
      `<div class="panel__row panel__row--header">`,
      `<div class="rail rail--justified js-catalog-card__rail">`,
      `<div class="rail__item"><a href="${ mod.url }" class="js-catalog-card__title-link"><strong>${ mod.title }</strong></a></div>`,
      `<div class="rail__item">${ tierBadge }</div>`,
      `</div>`,
      `</div>`,
      `<div class="panel__row">`,
      mod.formattedDesc ? `<p class="type-small no-margin-top">${ mod.formattedDesc }</p>` : "",
      `<dl class="definition-list definition-list--compact definition-list--inline-all type-small no-margin-bottom">`,
      primaryImport ? `<div><dt>Primary Export</dt><dd><code>${ mod.initExport ? `${ mod.initExport }()` : primaryImport }</code></dd></div>` : "",
      attrs ? `<div><dt>Attributes</dt><dd>${ attrs }</dd></div>` : "",
      scssLinks ? `<div><dt>Paired SCSS</dt><dd>${ scssLinks }</dd></div>` : "",
      `</dl>`,
      `</div>`,
      `</div>`
    ].filter(Boolean).join("\n");
  };

  if (category === "ui") {
    const declarativeCards = catalog.declarativeUi.map(renderModulePanel).join("\n");
    const programmaticCards = catalog.programmaticUi.map(renderModulePanel).join("\n");

    return {
      title: "UI Modules",
      lead: "Interactive user interface behaviors split into two tiers: ready-to-use <strong>Declarative <code>init()</code> Behaviors</strong> that bind automatically via <code>data-ulu-*</code> attributes, and <strong>Programmatic Classes &amp; Engines</strong> for custom or dynamic integrations.",
      bodyHtml: [
        `<section class="js-catalog-section">`,
        `<div class="rail rail--justified rail--rule">`,
        `<div class="rail__item"><h2 class="h2 no-margin" id="declarative-behaviors">Declarative Behaviors (<code>init()</code>)</h2></div>`,
        `<div class="rail__item"><span class="tag tag--accent">${ catalog.declarativeUi.length } Modules &bull; Recommended Default</span></div>`,
        `</div>`,
        `<p class="type-light">For 95% of use cases, import the module's <code>*Init()</code> function, call it once at startup, and configure elements directly in HTML using <code>data-ulu-*</code> attributes.</p>`,
        `<div class="js-catalog-grid">`,
        declarativeCards,
        `</div>`,
        `</section>`,
        `<section class="js-catalog-section margin-top-large">`,
        `<div class="rail rail--justified rail--rule">`,
        `<div class="rail__item"><h2 class="h2 no-margin" id="programmatic-classes">Programmatic Classes &amp; Low-Level Engines</h2></div>`,
        `<div class="rail__item"><span class="tag tag--subtle">${ catalog.programmaticUi.length } Modules &bull; Advanced Usage</span></div>`,
        `</div>`,
        `<p class="type-light">Foundational classes and engines used under the hood by the declarative initializers (e.g., <code>Collapsible</code> powers <code>Popover</code>; <code>TabManager</code> powers <code>tabsInit()</code>; <code>OverflowScroller</code> powers <code>scrollSliderInit()</code>). Instantiate these directly only when building custom widgets or programmatic workflows.</p>`,
        `<div class="js-catalog-grid">`,
        programmaticCards,
        `</div>`,
        `</section>`
      ].join("\n")
    };
  }

  if (category === "core") {
    const cards = catalog.coreModules.map(renderModulePanel).join("\n");
    return {
      title: "Core Modules",
      lead: "Cross-cutting runtime infrastructure: global settings (<code>updateSettings</code>), lifecycle events (<code>dispatchCoreEvent(\"pageModified\")</code>), the <code>ComponentInitializer</code> engine, and diagnostic logging.",
      bodyHtml: [
        `<div class="callout crop-margins margin-bottom-large">`,
        `<strong>When do you need Core modules?</strong> Most applications only ever call <code>updateSettings()</code> to configure global icon classes or <code>dispatchCoreEvent("pageModified", container)</code> after injecting dynamic HTML. The remaining exports (<code>ComponentInitializer</code>, <code>Logger</code>) are for authoring custom components.`,
        `</div>`,
        `<div class="js-catalog-grid">`,
        cards,
        `</div>`
      ].join("\n")
    };
  }

  const cards = catalog.utilsModules.map(renderModulePanel).join("\n");
  return {
    title: "Utility Modules",
    lead: "Internal DOM, ID, positioning (Floating UI), Font Awesome, and media helpers used across <code>@ulu/frontend</code> components and re-exported for advanced custom code.",
    bodyHtml: [
      `<div class="callout crop-margins margin-bottom-large">`,
      `<strong>Internal &amp; Helper Reference:</strong> These utilities are primarily used internally by UI components and are documented here for completeness or custom extensions.`,
      `</div>`,
      `<div class="js-catalog-grid">`,
      cards,
      `</div>`
    ].join("\n")
  };
}

let _sanitizeWindow = null;

/**
 * Sanitizes demo HTML for static miniature showcase previews:
 * strips data-ulu-* attributes (so JS widgets don't initialize inside thumbnails) and id attributes (prevents duplicate IDs).
 * @param {String} html
 * @returns {String}
 */
export function sanitizeShowcaseHtml(html) {
  if (!html) return "";
  if (!_sanitizeWindow) {
    _sanitizeWindow = new Window({
      settings: {
        disableJavaScriptEvaluation: true,
        disableJavaScriptFileLoading: true,
        disableCSSFileLoading: true
      }
    });
  }
  const template = _sanitizeWindow.document.createElement("template");
  template.innerHTML = html;
  for (const el of template.content.querySelectorAll("*")) {
    for (const attr of Array.from(el.attributes)) {
      if (attr.name === "id" || attr.name.startsWith("data-ulu-")) {
        el.removeAttribute(attr.name);
      }
    }
  }
  return template.innerHTML.trim();
}

const SCALED_SHOWCASE_MODULES = new Set([
  "data-table",
  "data-list",
  "sticky-list",
  "wysiwyg",
  "form-theme",
  "scroll-slider",
  "slider",
  "flipcard-grid",
  "card-grid",
  "tile-grid",
  "tile-grid-overlay",
  "image-grid",
  "data-grid",
  "hero",
  "basic-hero",
  "overlay-section",
  "captioned-figure",
  "graphic-text-group",
  "panel",
  "table-scroller",
  "typography",
  "themes",
  "units",
  "layout"
]);

/**
 * Builds the structured visual showcase catalog for /showcase/ and /scss/components/
 * @returns {Array<Object>}
 */
export function getExploreCatalog() {
  const graph = getDocGraph();

  const sectionDefinitions = [
    {
      id: "elements",
      layer: "Components",
      title: "Elements & Controls",
      shortTitle: "Elements",
      url: "/scss/components/elements/",
      description: "Buttons, cards, badges, tags, icons, rules, and core visual UI building blocks.",
      match: (meta) => meta.section === "components" && meta.subCategory === "elements"
    },
    {
      id: "forms",
      layer: "Components",
      title: "Forms & Inputs",
      shortTitle: "Forms",
      url: "/scss/components/forms/",
      description: "Form themes, input groups, switches, and custom control layouts.",
      match: (meta) => meta.section === "components" && meta.subCategory === "forms"
    },
    {
      id: "collapsible",
      layer: "Components",
      title: "Collapsible & Overlays",
      shortTitle: "Collapsible",
      url: "/scss/components/collapsible/",
      description: "Interactive accordions, tabs, modals, popovers, flipcards, and sliders.",
      match: (meta) => meta.section === "components" && meta.subCategory === "collapsible"
    },
    {
      id: "navigation",
      layer: "Components",
      title: "Navigation",
      shortTitle: "Navigation",
      url: "/scss/components/navigation/",
      description: "Breadcrumbs, pagers, nav strips, skip links, and vertical menu stacks.",
      match: (meta) => meta.section === "components" && meta.subCategory === "navigation"
    },
    {
      id: "editorial",
      layer: "Components",
      title: "Editorial & Content",
      shortTitle: "Editorial",
      url: "/scss/components/editorial/",
      description: "Rich-text (.wysiwyg) containers, callouts, pull quotes, headline labels, and rules.",
      match: (meta) => meta.section === "components" && meta.subCategory === "editorial"
    },
    {
      id: "lists",
      layer: "Components",
      title: "Lists & Tables",
      shortTitle: "Lists",
      url: "/scss/components/lists/",
      description: "Ordered/unordered lists, counter lists, inline lists, definition lists, data lists, and data tables.",
      match: (meta) => meta.section === "components" && meta.subCategory === "lists"
    },
    {
      id: "layout",
      layer: "Components",
      title: "Layout & Grids",
      shortTitle: "Layout",
      url: "/scss/components/layout/",
      description: "Heroes, grids, panels, rails, ratio boxes, overlay sections, and table scrollers.",
      match: (meta) => meta.section === "components" && meta.subCategory === "layout"
    },
    {
      id: "feedback",
      layer: "Components",
      title: "Feedback & Status",
      shortTitle: "Feedback",
      url: "/scss/components/feedback/",
      description: "Progress bars, circular progress indicators, skeleton loaders, spinners, and placeholders.",
      match: (meta) => meta.section === "components" && meta.subCategory === "feedback"
    },
    {
      id: "base",
      layer: "Base",
      title: "Base Layer",
      shortTitle: "Base",
      url: "/scss/base/",
      description: "Top-of-stylesheet rules emitted before components—themes, typography, default HTML elements, color contexts, layout, keyframes, and print.",
      match: (meta) => meta.section === "base"
    },
    {
      id: "helpers",
      layer: "Helpers",
      title: "Helpers Layer",
      shortTitle: "Helpers",
      url: "/scss/helpers/",
      description: "Bottom-of-stylesheet utility override classes for typography, spacing, color, layout, display, print, and general utilities.",
      match: (meta) => meta.section === "helpers"
    }
  ];

  const allMetas = Object.values(graph.scssMetaByRelPath);

  return sectionDefinitions.map(sec => {
    const matched = allMetas.filter(sec.match);

    matched.sort((a, b) => a.title.localeCompare(b.title));

    const items = matched.map(meta => {
      const snippetEntry = graph.scssSnippetsByRelPath[meta.relPath];
      const pageDemos = snippetEntry ? snippetEntry.demos : [];
      const allDemos = snippetEntry ? (snippetEntry.allDemos || pageDemos) : [];
      const prose = meta.prose;
      const optionalJsSet = new Set(prose?.frontmatter?.optionalJs || []);

      // Collect unique JS behaviors
      const jsMap = new Map();
      const explicitJs = [
        ...(prose?.frontmatter?.relatedJs || []),
        ...(prose?.frontmatter?.optionalJs || [])
      ];
      for (const jsName of explicitJs) {
        const mod = graph.jsModules[jsName];
        if (mod) {
          jsMap.set(mod.name, {
            name: mod.name,
            title: mod.title,
            url: mod.url,
            isDeclarative: Boolean(mod.initExport),
            isOptional: optionalJsSet.has(mod.name),
            attr: mod.baseAttributes?.[0] || mod.knownAttributes?.[0] || "",
            exportName: mod.initExport ? `${ mod.initExport }()` : (mod.classExport || "")
          });
        }
      }
      for (const d of pageDemos) {
        for (const jsRef of d.usedJs || []) {
          if (!jsMap.has(jsRef.name)) {
            jsMap.set(jsRef.name, {
              name: jsRef.name,
              title: jsRef.title,
              url: jsRef.url,
              isDeclarative: Boolean(jsRef.initExport),
              isOptional: optionalJsSet.has(jsRef.name),
              attr: jsRef.matchedAttributes?.[0] || "",
              exportName: jsRef.initExport ? `${ jsRef.initExport }()` : (jsRef.classExport || "")
            });
          }
        }
      }
      if (meta.section === "components") {
        for (const mod of Object.values(graph.jsModules)) {
          if (mod.relatedScssNames.has(meta.name) && !jsMap.has(mod.name)) {
            jsMap.set(mod.name, {
              name: mod.name,
              title: mod.title,
              url: mod.url,
              isDeclarative: Boolean(mod.initExport),
              isOptional: optionalJsSet.has(mod.name),
              attr: mod.baseAttributes?.[0] || mod.knownAttributes?.[0] || "",
              exportName: mod.initExport ? `${ mod.initExport }()` : (mod.classExport || "")
            });
          }
        }
      }

      const relatedJs = Array.from(jsMap.values());
      const hasPrimaryJs = relatedJs.some(j => j.isDeclarative && !j.isOptional);
      const hasOptionalJs = !hasPrimaryJs && relatedJs.some(j => j.isOptional);
      const jsBadgeLabel = hasPrimaryJs ? "JS" : (hasOptionalJs ? "Optional JS" : "");

      // Pick showcase demo: prefer explicit showcaseOnly / showcase flag, otherwise first demo
      const showcaseDemo = allDemos.find(d => d.showcaseOnly)
        || allDemos.find(d => d.showcase)
        || pageDemos[0]
        || null;

      const isScaled = Boolean(
        showcaseDemo?.showcaseScale
        || showcaseDemo?.previewMode === "fullscreen"
        || showcaseDemo?.noContainer
        || showcaseDemo?.nocontainer
        || meta.subCategory === "layout"
        || meta.name.endsWith("-grid")
        || SCALED_SHOWCASE_MODULES.has(meta.name)
      );

      const showcaseHtml = showcaseDemo
        ? sanitizeShowcaseHtml(
            when(showcaseDemo.wrapperClass, c => `<div class="${ c }">\n${ showcaseDemo.html }\n</div>`, showcaseDemo.html)
          )
        : "";

      const prefixInfo = getScssPrefixInfo(meta.section, meta.name);

      return {
        id: `${ sec.id }-${ meta.name }`,
        name: meta.name,
        title: meta.title,
        url: meta.url,
        apiUrl: `${ meta.url }#tab-${ meta.name }-api`,
        prefix: prefixInfo.fullPrefixPattern,
        description: renderInlineMarkdown(meta.description || ""),
        hasDemos: pageDemos.length > 0 || Boolean(showcaseDemo),
        demoCount: pageDemos.length,
        showcaseHtml,
        showcaseMode: isScaled ? "scaled" : "normal",
        showcaseScale: showcaseDemo?.showcaseScale || null,
        relatedJs,
        jsBadgeLabel
      };
    });

    return {
      ...sec,
      items,
      demoItems: items.filter(i => i.hasDemos),
      configOnlyItems: items.filter(i => !i.hasDemos),
      totalCount: items.length
    };
  });
}

/**
 * Builds the prefix-grouped Reference index catalog in cascade order (Core, Base, Components, Helpers)
 * @returns {Array<Object>}
 */
export function getReferenceCatalog() {
  const graph = getDocGraph();

  const groups = [
    {
      id: "core",
      title: "Core",
      prefix: "ulu.*",
      url: "/scss/core/",
      description: renderInlineMarkdown("Configuration registries, functions, and mixins (e.g. `ulu.color-set()`, `ulu.typography-size()`). Never output CSS on their own."),
      items: []
    },
    {
      id: "base",
      title: "Base",
      prefix: "base-",
      url: "/scss/base/",
      description: renderInlineMarkdown("Top-of-stylesheet styles emitted before components (`ulu.base-<module>-styles()`)."),
      items: []
    },
    {
      id: "components",
      title: "Components",
      prefix: "component-",
      url: "/scss/components/",
      description: renderInlineMarkdown("Self-contained UI component styles emitted in the middle of the stylesheet (`ulu.component-<module>-styles()`)."),
      items: []
    },
    {
      id: "helpers",
      title: "Helpers",
      prefix: "helper-",
      url: "/scss/helpers/",
      description: renderInlineMarkdown("Bottom-of-stylesheet utility classes emitted after components (`ulu.helper-<module>-styles()`)."),
      items: []
    }
  ];

  const groupMap = Object.fromEntries(groups.map(g => [g.id, g]));

  for (const meta of Object.values(graph.scssMetaByRelPath)) {
    const target = groupMap[meta.section];
    if (!target) continue;
    const prefixInfo = getScssPrefixInfo(meta.section, meta.name);
    target.items.push({
      name: meta.name,
      title: meta.title,
      url: meta.url,
      subCategory: meta.subCategory,
      prefix: prefixInfo.fullPrefix,
      layerTag: prefixInfo.layerTag,
      description: renderInlineMarkdown(meta.description || "")
    });
  }

  for (const g of groups) {
    g.items.sort((a, b) => a.name.localeCompare(b.name));
  }

  return groups;
}

/**
 * Builds a lightweight static search index for the header search modal
 * @returns {Array<Object>}
 */
export function getSearchIndex() {
  const graph = getDocGraph();
  const entries = [
    {
      title: "Installation",
      url: "/guide/installation/",
      group: "Guide",
      description: "Install @ulu/frontend and import CSS/SCSS and JavaScript.",
      keywords: "npm install style.css scss full"
    },
    {
      title: "How It Works",
      url: "/guide/how-it-works/",
      group: "Guide",
      description: "End-to-end workflow connecting HTML markup, SCSS layers, and JS behaviors.",
      keywords: "layers core base components helpers workflow modal dialog"
    },
    {
      title: "Config & Theming",
      url: "/guide/theming/",
      group: "Guide",
      description: "Local _ulu.scss hub, module naming, fallback inheritance, set-includes and set-excludes.",
      keywords: "set get styles module naming excludes includes config theming"
    },
    {
      title: "Recommended Project Setup",
      url: "/guide/recommended-setup/",
      group: "Guide",
      description: "Vite loadPaths setup for clean @use ulu imports.",
      keywords: "vite loadpaths sass setup"
    },
    {
      title: "Theming (Light/Dark Mode)",
      url: "/guide/theming-light-dark/",
      group: "Guide",
      description: "CSS custom property themes, theme-dark, theme-inverse, and themeToggleInit.",
      keywords: "dark mode light mode theme-toggle cssvar themes"
    },
    {
      title: "JavaScript System",
      url: "/guide/javascript-system/",
      group: "Guide",
      description: "Declarative init(), data-ulu-* attributes, updateSettings(), and pageModified events.",
      keywords: "init data-ulu updateSettings pageModified ComponentInitializer"
    },
    {
      title: "Advanced Guides",
      url: "/guide/advanced/",
      group: "Guide",
      description: "Creating SCSS modules, JS components, dependent libraries, UMD, and MCP support.",
      keywords: "custom modules libraries umd mcp ai"
    },
    {
      title: "Component Showcase",
      url: "/showcase/",
      group: "Showcase",
      description: "Visual gallery of all UI components with live previews.",
      keywords: "components gallery browse visual preview"
    },
    {
      title: "SCSS Reference",
      url: "/scss/reference/",
      group: "SCSS",
      description: "Every Sass module in the library grouped by prefix (core, base-, component-, helper-).",
      keywords: "reference index prefix core base component helper"
    }
  ];

  // Add all SCSS modules
  const sectionLabels = {
    core: "SCSS · Core",
    base: "SCSS · Base",
    components: "SCSS · Component",
    helpers: "SCSS · Helper"
  };

  for (const meta of Object.values(graph.scssMetaByRelPath)) {
    const prefixInfo = getScssPrefixInfo(meta.section, meta.name);
    const snippetEntry = graph.scssSnippetsByRelPath[meta.relPath];
    const demoTitles = (snippetEntry?.demos || []).map(d => d.title || "").filter(Boolean);
    const kwParts = [
      meta.name,
      meta.subCategory || "",
      prefixInfo.fullPrefix,
      `${ prefixInfo.fullPrefix }-set`,
      prefixInfo.stylesCall || "",
      ...demoTitles
    ];
    entries.push({
      title: meta.title,
      url: meta.url,
      group: sectionLabels[meta.section] || "SCSS",
      code: prefixInfo.fullPrefixPattern,
      description: stripInlineMarkdown(meta.description || ""),
      keywords: kwParts.filter(Boolean).join(" ")
    });
  }

  // Add all JS modules (deduplicated by url)
  const seenJs = new Set();
  for (const mod of Object.values(graph.jsModules)) {
    if (seenJs.has(mod.url)) continue;
    seenJs.add(mod.url);
    const groupLabel = mod.category === "ui"
      ? (mod.isDeclarative ? "JS · UI (init)" : "JS · UI (Class)")
      : `JS · ${ formatTitle(mod.category) }`;
    entries.push({
      title: mod.title,
      url: mod.url,
      group: groupLabel,
      code: mod.initExport ? `${ mod.initExport }()` : (mod.classExport || mod.publicExports?.[0] || ""),
      description: stripInlineMarkdown(mod.description || ""),
      keywords: [
        mod.name,
        ...(mod.publicExports || []),
        ...(mod.knownAttributes || [])
      ].join(" ")
    });
  }

  return entries;
}


