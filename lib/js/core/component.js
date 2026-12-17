/**
 * @module component
 * @since 0.0.1
 * @updated 0.8.0 - Added ComponentInstance base class and initializer registry/teardown API
 * @description Core classes and mechanisms that define how UI components are created and managed within the library
 */

import { hasRequiredProps } from "@ulu/utils/object.js";
import { getDatasetOptionalJson } from "@ulu/utils/browser/dom.js";
import { dataAttributeToDatasetKey } from "../utils/dom.js";
import { createUluEvent, getCoreEventName } from "./events.js";
import { Logger } from "./logger.js";

/**
 * Class serves as a utility for UI modules, handling the selection of elements,
 * initialization of corresponding component instances, and WeakMap-backed instance
 * tracking and teardown within the module.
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
    this.instances = new WeakMap();
    this._listeners = new Map();
  }
  /**
   * Initializes the component based on the provided configuration.
   * @param {Object} config The initialization configuration.
   * @param {Function} config.setup The setup function to call for each element.
   * @param {Function} [config.update] The update function to call for already initialized elements on coreEvents.
   * @param {String} [config.key=null] The optional key to use with attribute selector.
   * @param {Boolean} [config.withData=false] Whether to retrieve element data.
   * @param {Array.<String>} [config.coreEvents=null] An array of core event names (e.g., "pageModified") that should trigger a re-initialization.
   * @param {HTMLElement|Document} [config.context=document] The context to query within.
   */
  init(config) {
    this.setupElements(config);
    // Attach handler to reinitialize if page is updated.
    // Specifically checking entire document in case element that dispatched
    // event made alterations outside of itself.
    if (config.coreEvents?.length) {
      const keyScope = config.key ?? "";
      config.coreEvents.forEach(name => {
        const eventName = getCoreEventName(name);
        if (!eventName) return;
        const listenerKey = `${ eventName }::${ keyScope }`;
        if (this._listeners.has(listenerKey)) return;
        const handler = () => {
          this.setupElements(config);
          if (config.update) {
            this.updateElements(config);
          }
        };
        document.addEventListener(eventName, handler);
        this._listeners.set(listenerKey, { eventName, handler });
      });
    }
  }
  /**
   * Removes all coreEvent listeners previously attached by `init()`.
   */
  removeListeners() {
    this._listeners.forEach(({ eventName, handler }) => {
      document.removeEventListener(eventName, handler);
    });
    this._listeners.clear();
  }
  /**
   * Processes the elements based on the provided configuration.
   * Errors thrown by individual element setups are caught and logged so remaining elements still initialize.
   * @param {Object} config The initialization configuration.
   * @param {Function} config.setup The setup function to call for each element.
   * @param {String} [config.key] The optional key to use with attribute selector.
   * @param {Boolean} [config.withData=false] Whether to retrieve element data.
   * @param {HTMLElement|Document} [config.context=document] The context to query within.
   */
  setupElements(config) {
    const { setup, key, withData, context } = config;
    const elementsWithData = this.queryAllInitial(key, withData, context);
    elementsWithData.forEach(elementWithData => {
      try {
        const result = setup(elementWithData, this);
        if (result && typeof result.catch === "function") {
          result.catch(error => {
            this.logError("Error setting up element", elementWithData.element, error);
          });
        }
      } catch (error) {
        this.logError("Error setting up element", elementWithData.element, error);
      }
    });
  }
  /**
   * Processes the already initialized elements based on the provided configuration.
   * @param {Object} config The initialization configuration.
   * @param {Function} config.update The update function to call for each element.
   * @param {String} [config.key] The optional key to use with attribute selector.
   * @param {Boolean} [config.withData=false] Whether to retrieve element data.
   * @param {HTMLElement|Document} [config.context=document] The context to query within.
   */
  updateElements(config) {
    const { update, key, withData, context } = config;
    const elementsWithData = this.queryAllInitialized(key, withData, context);
    elementsWithData.forEach(elementWithData => {
      try {
        const result = update(elementWithData, this);
        if (result && typeof result.catch === "function") {
          result.catch(error => {
            this.logError("Error updating element", elementWithData.element, error);
          });
        }
      } catch (error) {
        this.logError("Error updating element", elementWithData.element, error);
      }
    });
  }
  /**
   * Get an attribute name
   * @param {String} [key] Optional key, if no key will return baseAttribute if key will return key added to base
   * @returns {String} String like data-ulu-dialog or data-ulu-dialog-element
   */
  getAttribute(key) {
    const { baseAttribute } = this.options;
    return key ? `${ baseAttribute }-${ key }` : `${ baseAttribute }`;
  }
  /**
   * Create an attribute selector
   * @param {String} [key] Optional key (see getAttribute)
   * @returns {String}
   */
  attributeSelector(key) {
    return `[${ this.getAttribute(key) }]`;
  }
  /**
   * Create an attribute selector for initial (uninitialized) elements
   * @param {String} [key] Optional key
   * @returns {String}
   */
  attributeSelectorInitial(key) {
    return `${ this.attributeSelector(key) }:not([${ this.getAttribute("init") }])`;
  }
  /**
   * Create an attribute selector for initialized elements
   * @param {String} [key] Optional key
   * @returns {String}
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
        item.initialize = (instance) => this.initializeElement(element, instance);
      }
      return item;
    });
  }
  /**
   * Queries all main elements of a component that have not been initialized and extracts their data attributes.
   * @param {String} [key] Optional attribute key.
   * @param {Boolean} [withData] Include dataset from element (as optional JSON)
   * @param {Node} [context=document] Element to query elements from
   * @returns {Array.<{element: HTMLElement, data: Object, initialize: Function}>} An array of objects containing the elements, their data, and convenience function initialize(instance) which marks the element initialized and optionally registers its instance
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
   * @param {String} [key] Optional attribute key.
   * @param {Boolean} [withData] Include dataset from element (as optional JSON)
   * @param {Node} [context=document] Element to query elements from
   * @returns {Array.<{element: HTMLElement, data: Object}>} An array of objects containing the elements and their data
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
   * Sets the init attribute on an element, marking it as initialized, and optionally registers its component instance.
   * @param {HTMLElement} element The element to initialize.
   * @param {Object} [instance] Optional component instance to associate with the element.
   */
  initializeElement(element, instance) {
    element.setAttribute(this.getAttribute("init"), "");
    if (instance !== undefined && instance !== null) {
      this.instances.set(element, instance);
      if (typeof instance.addCleanup === "function") {
        instance.addCleanup(() => {
          this._unregisterElement(element);
        });
      }
    }
  }
  /**
   * Removes an element from the instance registry and clears its init attribute.
   * @param {HTMLElement} element The element to unregister.
   * @private
   */
  _unregisterElement(element) {
    this.instances.delete(element);
    element.removeAttribute(this.getAttribute("init"));
  }
  /**
   * Queries all initialized DOM elements in context, optionally scoped to a specific key.
   * @param {Node} [context=document] Container to query within.
   * @param {String} [key] Optional attribute key.
   * @returns {Array.<HTMLElement>}
   * @private
   */
  _queryInitializedElements(context = document, key) {
    const selector = key
      ? this.attributeSelectorInitialized(key)
      : this.attributeSelector("init");
    return [ ...context.querySelectorAll(selector) ];
  }
  /**
   * Retrieves the registered component instance for an element.
   * @param {HTMLElement} element The element to look up.
   * @returns {Object|undefined} The component instance, if registered.
   */
  getInstance(element) {
    return this.instances.get(element);
  }
  /**
   * Checks whether an element has a registered component instance.
   * @param {HTMLElement} element The element to check.
   * @returns {Boolean}
   */
  hasInstance(element) {
    return this.instances.has(element);
  }
  /**
   * Returns all live registered component instances within the given context.
   * @param {Node} [context=document] The container to query within.
   * @param {String} [key] Optional attribute key to filter by.
   * @returns {Array.<Object>} Array of registered component instances.
   */
  getInstances(context = document, key) {
    return this._queryInitializedElements(context, key)
      .map(element => this.instances.get(element))
      .filter(instance => instance !== undefined);
  }
  /**
   * Destroys the registered component instance for an element and clears its init attribute.
   * @param {HTMLElement} element The element to destroy.
   */
  destroy(element) {
    if (!element) return;
    const instance = this.instances.get(element);
    this._unregisterElement(element);
    if (instance && typeof instance.destroy === "function") {
      try {
        instance.destroy();
      } catch (error) {
        this.logError("Error destroying element", element, error);
      }
    }
  }
  /**
   * Destroys all initialized component instances within the given context.
   * @param {Node} [context=document] The container to query within.
   * @param {String} [key] Optional attribute key to filter by.
   */
  destroyAll(context = document, key) {
    this._queryInitializedElements(context, key).forEach(element => {
      this.destroy(element);
    });
  }
  /**
   * Get an elements dataset value as JSON or other value
   * @param {HTMLElement} element The element to extract data from.
   * @param {String} [key] Optional attribute key.
   * @returns {*} The value of the dataset, if JSON will return object else will return string value or undefined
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
 * Base class for representing individual occurrences of a UI component, providing
 * standardized option merging, leveled logging, AbortController-backed event
 * listener cleanup, ULU event dispatching, and idempotent destruction.
 */
export class ComponentInstance {
  /**
   * Default options for the component (override in subclasses).
   * @type {Object}
   */
  static defaults = {};

  /**
   * Create a new ComponentInstance
   * @param {Object} [config] Configuration for the base instance.
   * @param {String|null} [config.type=null] Component type identifier (e.g., "tooltip", "scroll-anchors"). Used as the event namespace for `emit()` and fallback logger name.
   * @param {String|null} [config.name=null] Display name for the Logger (defaults to `type` or "ComponentInstance").
   * @param {Object|null} [config.options=null] User options to merge with defaults.
   * @param {Object|null} [config.defaults=null] Custom default options object (defaults to `this.constructor.defaults`).
   * @param {HTMLElement|null} [config.element=null] Optional primary DOM element (used as default target for `emit()`).
   */
  constructor({ type = null, name = null, options = null, defaults = null, element = null } = {}) {
    this.type = type;
    this.element = element;
    this.options = Object.assign({}, defaults || this.constructor.defaults, options);
    this.logger = new Logger(name || type || "ComponentInstance", this.options);
    this.destroyed = false;
    this._abortController = null;
    this._cleanups = [];
  }

  /**
   * Lazily-created AbortSignal that aborts automatically when `destroy()` is called.
   * @returns {AbortSignal}
   * @protected
   */
  get signal() {
    if (!this._abortController) {
      this._abortController = new AbortController();
    }
    return this._abortController.signal;
  }

  /**
   * Attaches an event listener that is automatically removed when `destroy()` is called.
   * @param {EventTarget} target The DOM element, document, or window to listen on.
   * @param {String} eventName The event type (e.g., "click", "keydown").
   * @param {Function} listener The event handler.
   * @param {Object|Boolean} [options] Optional addEventListener options.
   * @protected
   */
  on(target, eventName, listener, options) {
    if (!target || this.destroyed) return;
    const listenerOptions = typeof options === "boolean"
      ? { capture: options, signal: this.signal }
      : { ...options, signal: this.signal };
    target.addEventListener(eventName, listener, listenerOptions);
  }

  /**
   * Registers a cleanup callback to be executed when `destroy()` is called.
   * @param {Function} cleanupFn Function to run during teardown.
   * @protected
   */
  addCleanup(cleanupFn) {
    if (typeof cleanupFn !== "function") return;
    if (this.destroyed) {
      cleanupFn();
      return;
    }
    this._cleanups.push(cleanupFn);
  }

  /**
   * Dispatches a ULU-namespaced CustomEvent (`ulu:<type>:<eventName>`, or `ulu:<eventName>` if `type` is unset).
   * @param {String} eventName The event action name (e.g., "change", "open").
   * @param {*} [detail=null] Custom detail payload for the event.
   * @param {EventTarget} [target=this.element] Element to dispatch the event on.
   * @param {Object} [options] CustomEvent options (defaults to `{ bubbles: true }`).
   * @returns {Boolean} Result of `dispatchEvent`, or `false` if no target is available.
   * @protected
   */
  emit(eventName, detail = null, target = this.element, options) {
    if (!target) return false;
    const fullType = this.type ? `${ this.type }:${ eventName }` : eventName;
    const event = createUluEvent(fullType, detail, options);
    return target.dispatchEvent(event);
  }

  /**
   * Cleans up all listeners attached via `on()` / `signal` and executes all registered cleanup callbacks.
   * Safe to call multiple times (idempotent).
   */
  destroy() {
    if (this.destroyed) return;
    this.destroyed = true;
    if (this._abortController) {
      this._abortController.abort();
      this._abortController = null;
    }
    while (this._cleanups.length) {
      const cleanup = this._cleanups.pop();
      try {
        cleanup();
      } catch (error) {
        this.logger.error("Error during cleanup", error);
      }
    }
  }
}
