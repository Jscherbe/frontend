/**
 * @module print
 * @since 0.0.1
 * @description Binds `[data-ulu-print]` trigger buttons to invoke the browser print dialog for either the entire document or a specific target element selector.
 */

import { ComponentInitializer } from "../core/component.js";
import { Logger } from "../core/logger.js";
import { getElement } from "@ulu/utils/browser/dom.js";
import { printElement } from "@ulu/utils/browser/print.js";

const logger = new Logger("Print");

const initializer = new ComponentInitializer({
  type: "print",
  baseAttribute: "data-ulu-print"
});

/**
 * Default options
 */
const defaults = {
  /**
   * Print element/selector
   */
  element: null,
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
      const instance = setupTrigger(element, data);
      initialize(instance);
    }
  });
}

/**
 * Setup a single trigger (can be used manually without attr if needed)
 */
function setupTrigger(trigger, userOptions) {
  const config = Object.assign({}, defaults, userOptions);
  const handleClick = () => {
    // Option to print a specific element
    if (config.element) {
      const element = getElement(config.element);
      if (element) {
        printElement(element);
      } else {
        logger.error("Unable to find element to print", trigger, config);
      }
    // Default behavior print window
    } else {
      window.print();
    }
  };
  trigger.addEventListener("click", handleClick);

  return {
    destroy() {
      trigger.removeEventListener("click", handleClick);
    }
  };
}
