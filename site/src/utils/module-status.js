import fs from "fs";
import path from "path";
import { meta as siteMeta, moduleStatus } from "../data/site.js";

const posterMetaCache = new Map();

/**
 * Clears the cached SCSS poster-comment metadata (call on SassDoc rebuilds)
 */
export function clearPosterMetaCache() {
  posterMetaCache.clear();
}

/**
 * Parses a version tag value like "0.8.0" or "0.8.0 - Added new option"
 * @param {String} text
 * @returns {Object|null} { version, description }
 */
export function parseVersionTag(text) {
  if (!text || typeof text !== "string") return null;
  const trimmed = text.trim();
  if (!trimmed) return null;
  const match = /^\s*([^\s]+)\s*(?:-\s*([\s\S]*)|([\s\S]*))?$/.exec(trimmed);
  if (!match || !match[1]) return null;
  const version = match[1].replace(/^v/i, "").trim();
  const description = (match[2] || match[3] || "").trim();
  return { version, description };
}

/**
 * Compares two semver strings (e.g. "0.8.0" vs "0.6.0")
 * @param {String} a
 * @param {String} b
 * @returns {Number} -1 if a < b, 0 if equal, 1 if a > b
 */
export function compareSemver(a, b) {
  const parse = (ver) => String(ver || "")
    .replace(/^v/i, "")
    .split("-")[0]
    .split(".")
    .map(n => parseInt(n, 10) || 0);
  const pa = parse(a);
  const pb = parse(b);
  const len = Math.max(pa.length, pb.length, 3);
  for (let i = 0; i < len; i++) {
    const na = pa[i] || 0;
    const nb = pb[i] || 0;
    if (na > nb) return 1;
    if (na < nb) return -1;
  }
  return 0;
}

/**
 * Parses module-level @since and @updated annotations from an SCSS file's poster comment (//// ... ////)
 * @param {String} absFilePath
 * @returns {Object} { since: Array<Object>, updated: Array<Object> }
 */
export function parseScssPosterMeta(absFilePath) {
  if (!absFilePath) {
    return { since: [], updated: [] };
  }
  const resolved = path.resolve(absFilePath);
  if (posterMetaCache.has(resolved)) {
    return posterMetaCache.get(resolved);
  }

  const result = { since: [], updated: [] };
  if (fs.existsSync(resolved)) {
    const content = fs.readFileSync(resolved, "utf8");
    const posterRegex = /\/\/\/\/\r?\n([\s\S]*?)\r?\n\/\/\/\//g;
    let posterMatch;
    while ((posterMatch = posterRegex.exec(content)) !== null) {
      const lines = posterMatch[1].split(/\r?\n/);
      for (const line of lines) {
        const cleaned = line.trim().replace(/^\/\/\/\s*/, "");
        const sinceMatch = /^@since\s+(.+)$/.exec(cleaned);
        if (sinceMatch) {
          const parsed = parseVersionTag(sinceMatch[1]);
          if (parsed) result.since.push(parsed);
          continue;
        }
        const updatedMatch = /^@updated\s+(.+)$/.exec(cleaned);
        if (updatedMatch) {
          const parsed = parseVersionTag(updatedMatch[1]);
          if (parsed) result.updated.push(parsed);
        }
      }
    }
  }

  posterMetaCache.set(resolved, result);
  return result;
}

/**
 * Parses module-level @since and @updated annotations from a JSDoc module doclet
 * @param {Object} moduleDoc
 * @returns {Object} { since: Array<Object>, updated: Array<Object> }
 */
export function parseJsModuleMeta(moduleDoc) {
  const result = { since: [], updated: [] };
  if (!moduleDoc) return result;

  if (moduleDoc.since) {
    const sinceValues = Array.isArray(moduleDoc.since) ? moduleDoc.since : [moduleDoc.since];
    for (const val of sinceValues) {
      const parsed = typeof val === "string" ? parseVersionTag(val) : val;
      if (parsed?.version) result.since.push(parsed);
    }
  }

  if (Array.isArray(moduleDoc.customTags)) {
    for (const tag of moduleDoc.customTags) {
      if (tag?.tag === "updated" && tag.value) {
        const parsed = parseVersionTag(tag.value);
        if (parsed) result.updated.push(parsed);
      }
    }
  }

  return result;
}

/**
 * Normalizes since/updated metadata from either frontmatter or parsed objects
 * @param {Object} meta
 * @returns {Object} { since: Array<Object>, updated: Array<Object> }
 */
function normalizeMeta(meta = {}) {
  const normalizeList = (value) => {
    if (!value) return [];
    const arr = Array.isArray(value) ? value : [value];
    return arr
      .map(item => (typeof item === "string" ? parseVersionTag(item) : item))
      .filter(item => item && item.version);
  };
  return {
    since: normalizeList(meta.since),
    updated: normalizeList(meta.updated)
  };
}

/**
 * Computes the minimum version threshold for a status type ("new" or "updated")
 * using site.js config and the current package.json version.
 * @param {String} type "new" or "updated"
 * @param {String} [overrideMinVersion]
 * @returns {String}
 */
export function resolveMinVersion(type, overrideMinVersion = null) {
  if (overrideMinVersion) return overrideMinVersion;
  const config = moduleStatus?.[type] || {};
  if (config.minVersion) return config.minVersion;
  const parts = String(siteMeta.version || "0.0.0")
    .replace(/^v/i, "")
    .split("-")[0]
    .split(".")
    .map(n => parseInt(n, 10) || 0);
  const major = parts[0] || 0;
  const minor = parts[1] || 0;
  const range = typeof config.minorRange === "number" ? config.minorRange : 0;
  const targetMinor = Math.max(0, minor - range);
  return `${ major }.${ targetMinor }.0`;
}

/**
 * Resolves the active sidebar menu badge (New or Updated) based on the configured version ranges
 * @param {Object} meta Object containing since and/or updated (e.g. Eleventy page data)
 * @param {Object} [overrides] Optional { newMinVersion, updatedMinVersion }
 * @returns {Object|null} { type, label, version, description, title }
 */
export function getMenuBadgeStatus(meta, overrides = {}) {
  const { since, updated } = normalizeMeta(meta);
  const newMinVersion = resolveMinVersion("new", overrides?.newMinVersion);
  const updatedMinVersion = resolveMinVersion("updated", overrides?.updatedMinVersion);

  if (since.length > 0) {
    const latestSince = [...since].sort((a, b) => compareSemver(b.version, a.version))[0];
    if (compareSemver(latestSince.version, newMinVersion) >= 0) {
      return {
        type: "new",
        label: "New",
        version: latestSince.version,
        description: latestSince.description || "",
        title: `Added in v${ latestSince.version }`
      };
    }
  }

  if (updated.length > 0) {
    const latestUpdated = [...updated].sort((a, b) => compareSemver(b.version, a.version))[0];
    if (compareSemver(latestUpdated.version, updatedMinVersion) >= 0) {
      const detail = latestUpdated.description ? ` — ${ latestUpdated.description }` : "";
      return {
        type: "updated",
        label: "Updated",
        version: latestUpdated.version,
        description: latestUpdated.description || "",
        title: `Updated in v${ latestUpdated.version }${ detail }`
      };
    }
  }

  return null;
}

/**
 * Renders a compact version status tag for a module's page header meta strip
 * @param {Object} meta
 * @param {Object} [overrides]
 * @returns {String}
 */
export function renderStatusHeaderTag(meta, overrides = {}) {
  const { since, updated } = normalizeMeta(meta);
  const badge = getMenuBadgeStatus({ since, updated }, overrides);

  if (badge?.type === "new") {
    return `<span class="tag tag--accent tag--small" title="Added in v${ badge.version }">New in v${ badge.version }</span>`;
  }

  if (badge?.type === "updated") {
    const safeTooltip = badge.title.replace(/"/g, "&quot;");
    return `<span class="tag tag--subtle tag--small" data-ulu-tooltip="${ safeTooltip }" tabindex="0">Updated in v${ badge.version } <span class="fas fa-info-circle" aria-hidden="true"></span></span>`;
  }

  if (since.length > 0) {
    const firstSince = since[0];
    return `<span class="tag tag--subtle tag--small" title="Added in v${ firstSince.version }">Since v${ firstSince.version }</span>`;
  }

  return "";
}
