/**
 * @module scroll-slider
 * @since 0.0.1
 * @description Initializes horizontal `[data-ulu-scroll-slider]` carousels by pairing `OverflowScroller` controls with `overflow-scroller-pager` item pagination.
 */

import { ComponentInitializer } from "../core/component.js";
import { OverflowScroller } from "./overflow-scroller.js";
import { createPager } from "./overflow-scroller-pager.js";

/**
 * Scroll Slider Component Initializer
 */
export const initializer = new ComponentInitializer({ 
  type: "scroll-slider", 
  baseAttribute: "data-ulu-scroll-slider"
});

const attrSelectorTrack = initializer.attributeSelector("track");
const attrSelectorControls = initializer.attributeSelector("control-context");
const defaults = {
  amount: createPager()
};

/**
 * Initialize everything in document
 * - This will only initialize elements once, it is safe to call on page changes
 */
export function init() {
  initializer.init({
    withData: true,
    coreEvents: ["pageModified"],
    setup({ element, data, initialize }) {
      const instance = setupSlider(element, data);
      if (instance && !instance.destroyed) {
        initialize(instance);
      }
    }
  });
}

/**
 * Setup instance of scroll slider based on data-attributes
 * @param {Node} container The scroll slider container
 * @returns {OverflowScroller}
 */
function setupSlider(container, userOptions) {
  const config = Object.assign({}, defaults, userOptions);
  const elements = {
    track: container.querySelector(attrSelectorTrack),
    controls: container.querySelector(attrSelectorControls)
  };
  return new OverflowScroller(elements, config);
}