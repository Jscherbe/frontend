import path from "path";
import { list, headline } from "@ulu/markdown-output-utils";
import { parseScssPosterMeta } from "../../../../utils/module-status.js";

export default ({ item, headlineLevel, options }) => {
  const { since, file } = item.data;
  if (!since || !since.length) return;

  // Exclude module-level @since inherited from the file's poster comment (//// ... ////)
  // so it isn't repeated on every variable/mixin in the Sass API tab.
  let itemSince = since;
  if (options?.dir && file?.path) {
    const posterMeta = parseScssPosterMeta(path.resolve(options.dir, file.path));
    if (posterMeta.since.length > 0) {
      const posterVersions = new Set(
        posterMeta.since.map(s => `${ s.version }|${ s.description || "" }`)
      );
      itemSince = since.filter(s => !posterVersions.has(`${ s.version }|${ s.description || "" }`));
    }
  }

  if (!itemSince.length) return;

  return `
${ headline("Since", headlineLevel) }

${ list(itemSince, s => (s.description ? `\`${ s.version }\` - ${ s.description }` : `\`${ s.version }\``)) }

  `;
};
