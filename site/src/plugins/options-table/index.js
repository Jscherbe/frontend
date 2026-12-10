import { escapeHtml, renderInlineMarkdown } from "../../utils/doc-graph.js";

export default function(eleventyConfig) {
  eleventyConfig.addFilter("optionsTable", tableTemplate);
}

// NOTE: This has to be flat/no indent to avoid markdown hoisting <code> out of table
function tableTemplate(items, caption) {
  return `
<table class="data-table options-table">
${ caption ? `<caption>${ escapeHtml(caption) }</caption>` : "" }
<thead>
<tr>
<th>Option</th>
<th>Value</th>
<th>Description/Example</th>
</tr>
</thead>
<tbody>
${ items.map(rowTemplate).join("\n") }
</tbody>
</table>  
  `;
}

function rowTemplate(item) {
  return `
<tr>
<td><strong>${ escapeHtml(item.name) }</strong></td>
<td><strong>${ escapeHtml(item.values) }</strong></td>
<td>
${ item.description ? `<p>${ renderInlineMarkdown(item.description) }</p>` : "" }
${ item.example ? `<p class="options-table__example"><code>${ escapeHtml(item.example) }</code></p>` : "" }
</td>
</tr>
  `;
}

