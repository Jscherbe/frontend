/**
 * @module page
 * @description Document-level initialization utility that measures the browser scrollbar width and exposes it as a CSS custom property on the root element.
 */

import { addScrollbarCustomProperty } from "@ulu/utils/browser/dom.js";

/**
 * Initialize page module
 */
export function init() {
  addScrollbarCustomProperty();
}