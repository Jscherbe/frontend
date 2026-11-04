/**
 * @module component
 * @description Core classes and mechanisms that define how UI components are created and managed within the library
 */

import { hasRequiredProps } from "@ulu/utils/object.js";
import { getDatasetOptionalJson } from "@ulu/utils/browser/dom.js";
import { dataAttributeToDatasetKey } from "../utils/dom.js";
import { getCoreEventName } from "./events.js";
import { Logger } from "./logger.js";

/**
 * Class serves as a utility for UI modules, handling the selection of elements and the initialization of corresponding component instances, ensuring consistent setup within the module
 */
export class ComponentInitializer {
  static defaults = {
    type: null,
    baseAttribute: null
  };
  static requiredOptions = [
    "type",
    "baseAttribute"
  ];
  static hasRequiredOptions = hasRequiredProps(
    ComponentInitializer.requiredOptions
  );

  /**
   * Create a new instance of ComponentInitializer
   * @param {Object} options Options for configuring the component initializer.
   * @param {String} options.type Type of component (used for logs).
   * @param {String} options.baseAttribute Prefix and base attribute name (used for base attribute and further element attribute names).
   */
  constructor(options) {
    if (!ComponentInitializer.hasRequiredOptions(options)) {
      throw new Error(
        `Missing a required options: ${ ComponentInitializer.requiredOptions.join(", ") }`
      );
    }
    this.options = Object.assign({}, ComponentInitializer.defaults, options);
    this.logger = new Logger(`Initializer (${ this.options.type })`);
  }
  /**
   * Initializes the component based on the provided configuration.
   * @param {Object} config The initialization configuration.
   * @param {Function} config.setup The setup function to call for each element.
   * @param {Function} config.update The update function to call for already initialized elements on coreEvents.
   * @param {String} config.key [null] The optional key to use with attribute selector.
   * @param {Boolean} config.withData [null] Whether to retrieve element data.
   * @param {Array} config.coreEvents [null] An array of core event names (e.g., 'pageModified') that should trigger a re-initialization.
   * @param {HTMLElement} config.context [document] The context to query within.
   */
  init(config) {
    this.setupElements(config);
    // Attach Handler to reinitialize if page is updated
    // Specifically checking entire document in case element that dispatched 
    // event made alterations  outside of itself
    if (config.coreEvents?.length) {
      config.coreEvents.forEach(name => {
        const eventName = getCoreEventName(name);
        if (eventName) {
          document.addEventListener(eventName, () => {
            this.setupElements(config);
            if (config.update) {
              this.updateElements(config);
            }
          });
        }
      });
    }
  }
  /**
   * Processes the elements based on the provided configuration.
   * @param {object} config The initialization configuration.
   * @param {function} config.setup The setup function to call for each element.
   * @param {string} config.key The optional key to use with attribute selector.
   * @param {boolean} config.withData [false] Whether to retrieve element data.
   * @param {HTMLElement} config.context [document] The context to query within.
   */
  setupElements(config) {
    const { setup, key, withData, context } = config;
    const elementsWithData = this.queryAllInitial(key, withData, context);
    elementsWithData.forEach(elementWithData => setup(elementWithData, this));
  }
  /**
   * Processes the already initialized elements based on the provided configuration.
   * @param {object} config The initialization configuration.
   * @param {function} config.update The update function to call for each element.
   * @param {string} config.key The optional key to use with attribute selector.
   * @param {boolean} config.withData [false] Whether to retrieve element data.
   * @param {HTMLElement} config.context [document] The context to query within.
   */
  updateElements(config) {
    const { update, key, withData, context } = config;
    const elementsWithData = this.queryAllInitialized(key, withData, context);
    elementsWithData.forEach(elementWithData => update(elementWithData, this));
  }
  /**
   * Get an attribute name
   * @param {String} key Optional key, if no key will return baseAttribute if key will return key added to base
   * @returns {String} String like data-ulu-dialog or data-ulu-dialog-element
   */
  getAttribute(key) {
    const { baseAttribute }  = this.options;
    return key ? `${ baseAttribute }-${ key }` : `${ baseAttribute }`;
  }
  /**
   * Create an attribute selector
   * @param {String} key Optional key (see getAttribute)
   */
  attributeSelector(key) {
    return `[${ this.getAttribute(key) }]`;
  }
  /**
   * Create an attribute selector for initial
   * @param {String} key Optional key
   * @return {String}
   */  
  attributeSelectorInitial(key) {
    return `${ this.attributeSelector(key) }:not([${ this.getAttribute("init") }])`;
  }
  /**
   * Create an attribute selector for initialized elements
   * @param {String} key Optional key
   * @return {String}
   */  
  attributeSelectorInitialized(key) {
    return `${ this.attributeSelector(key) }[${ this.getAttribute("init") }]`;
  }
  /**
   * Internal helper to query and map elements.
   * @private
   */
  queryElements(selector, key, withData, context = document, isInitial = false) {
    const elements = [ ...context.querySelectorAll(selector) ];
    return elements.map((element) => {
      const item = {
        element,
        data: withData ? this.getData(element, key) : null
      };
      if (isInitial) {
        item.initialize = () => this.initializeElement(element);
      }
      return item;
    });
  }
  /**
   * Queries all main elements of a component that have not been initialized and extracts their data attributes.
   * @param {HTMLElement} context The context to query within.
   * @param {Boolean} withData Include dataset from element (as optional JSON)
   * @param {Node} context Element to query elements from
   * @returns {Array<{element: HTMLElement, data: object, initialize: Function}>} An array of objects containing the elements, their data, and convenience function initialize() which when called will set the init attribute on the element
   */
  queryAllInitial(key, withData, context = document) {
    return this.queryElements(
      this.attributeSelectorInitial(key), 
      key, 
      withData, 
      context, 
      true
    );
  }
  /**
   * Queries all main elements of a component that have already been initialized and extracts their data attributes.
   * @param {HTMLElement} context The context to query within.
   * @param {Boolean} withData Include dataset from element (as optional JSON)
   * @param {Node} context Element to query elements from
   * @returns {Array<{element: HTMLElement, data: object}>} An array of objects containing the elements and their data
   */
  queryAllInitialized(key, withData, context = document) {
    return this.queryElements(
      this.attributeSelectorInitialized(key), 
      key, 
      withData, 
      context, 
      false
    );
  }
  /**
   * Sets the init attribute on an element, marking it as initialized.
   * @param {HTMLElement} element The element to initialize.
   */
  initializeElement(element) {
    element.setAttribute(this.getAttribute("init"), "");
  }
  /**
   * Get an elements dataset value as JSON or other value
   * @return {*} The value of the dataset, if JSON will return object else will return string value or undefined
   */
  getData(element, key) {
    const datasetKey = dataAttributeToDatasetKey(this.getAttribute(key));
    return getDatasetOptionalJson(element, datasetKey);
  }
  /**
   * Will output namespaced console logs for the given initializer
   */
  log(...msgs) {
    this.logger.debug(...msgs);
  }
  /**
   * Will output namespaced console warnings for the given initializer
   */
  warn(...msgs) {
    this.logger.warn(...msgs);
  }
  /**
   * Will output namespaced console error for the given initializer
   */
  logError(...msgs) {
    this.logger.error(...msgs);
  }
}

/**
 * Class serves as a base for representing individual occurrences of a UI component, providing a consistent structure for each
 */
// export class ComponentInstance {

// } 