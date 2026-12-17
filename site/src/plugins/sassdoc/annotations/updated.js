import { parseVersionTag } from "../../../utils/module-status.js";

/**
 * Custom SassDoc annotation for @updated <version> [- description]
 * Modeled after SassDoc's built-in @since annotation.
 */
export default function updated() {
  return {
    name: "updated",
    parse(text) {
      return parseVersionTag(text) || {};
    },
    multiple: true
  };
}
