/**
 * @module grid
 * @since 0.0.1
 * @description Enhances `[data-grid]` layouts with dynamic row/column position classes (first, last, row-end) across responsive breakpoints to support divider rules.
 */

import { ComponentInitializer } from "../core/component.js";
import { setPositionClasses } from "../utils/dom.js";

/**
 * Dialog Component Initializer
 */
export const initializer = new ComponentInitializer({ 
  type: "grid", 
  baseAttribute: "data-grid"
});

/**
 * Sets up document for grid position classes
 * @param {Object} classes Classes (optional) @see setPositionClasses
 */
export function init(classes) {
  initializer.init({
    coreEvents: ["pageModified", "pageResized"],
    setup({ element, initialize }) {
      setPositionClasses(element, classes);
      initialize();
    },
    update({ element }) {
      setPositionClasses(element, classes);
    }
  });
}