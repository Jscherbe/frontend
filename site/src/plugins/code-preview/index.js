/**
 * @module plugins/code-preview
 * Plugin for code previews
 * - Adds a shortcode "CodePreview"
 * - Passes code through eleventy prism plugin
 */

import beautify from 'js-beautify';

let count = 0;
const newId = name => `code-preview-${ ++count }-${ name }`;

/**
 * Eleventy plugin that reuses the eleventy core syntax highlighting plugin 
 * for preview/code displays in the docs site
 * @param {Object} eleventyConfig 
 */
export default function(eleventyConfig) {

  eleventyConfig.addPairedShortcode("CodePreview", createPreview);
  // eleventyConfig.addPairedShortcode("CodePreviewRaw", createPreviewRaw);

  function createPreview(content, language = "html", options = {}) {
    const { highlight } = eleventyConfig?.javascript?.functions;
    const defaults = {
      beautify: false,
      debug: false,
      preview: true,
      beautifyOptions: {
        indent_size: 2,
        wrap_attributes: "preserve",
        indent_inner_html: true,
        indent_scripts: "normal"
      }
    };
    const config = { ...defaults, ...options };
    if (config.debug) {
      debugger;
    }
    if (highlight) {
      const markup = config.beautify ? beautify.html(content, config.beautifyOptions) : content;
      const highlighted = highlight(language, markup);
      if (highlighted) {
        const out = template(markup, highlighted, config).trim();
        return out
          .split("\n")
          .filter(line => line.trim() !== "")
          .join("\n");
      }
    }

    console.warn("Code preview plugin: unable to highlight:", content);
    return content;
  }

  // // Shortcut / Alias
  // function createPreviewRaw(content, language, options) {
  //   return createPreview(content, language, { ...options, beautify: false });
  // }

}

/**
 * Markup template for shortcode
 */
function template(markup, highlighted, config = {}) {
  const scriptId = newId("json");
  const showPreview = config.preview !== false;

  return `
<div class="demo-preview" markdown="0">
  ${ showPreview ? `
  <div class="demo-preview__rendered crop-margins">
    ${ markup }
  </div>
  ` : "" }
  <div class="demo-preview__toolbar">
    <strong class="demo-preview__toolbar-title">
      <span class="fas fa-code" aria-hidden="true"></span> HTML
    </strong>
    <div class="demo-preview__toolbar-actions">
      <button 
        class="button button--transparent button--small demo-preview__action-btn" 
        type="button" 
        aria-label="Copy HTML"
        data-copy-content="#${ scriptId }"
      >
        <span class="fas fa-copy" aria-hidden="true"></span>
        <span>Copy</span>
      </button>
    </div>
  </div>
  <div class="demo-preview__code">${ highlighted }</div>
  <script id="${ scriptId }" type="text/plain">
${ markup }
  </script>
</div>
  `;
}