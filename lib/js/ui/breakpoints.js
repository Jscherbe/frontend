/**
 * @module breakpoints
 * @since 0.0.1
 * @updated 0.8.0 - Reads breakpoint order from --breakpoint-order custom property
 * @description Reads active responsive breakpoint values exposed via CSS custom properties and triggers directional (`min`, `max`, `only`) JavaScript callbacks as the viewport resizes.
 */

// Pass breakpoints from CSS to stylesheet, use this to attach behaviors on breakpoints
import { removeArrayElement } from "@ulu/utils/array.js";
import { isBrowser } from "@ulu/utils/browser/dom.js";
import { getCoreEventName } from "../core/events.js";
import { wrapSettingString } from "../core/settings.js";
import { getCustomProperty } from "../utils/css.js";
import { Logger } from "../core/logger.js";

const getDefaultCustomProperty = prefix => getCustomProperty(prefix, "breakpoint");
const getDefaultCustomPropertyOrder = prefix => getCustomProperty(prefix, "breakpoint-order");

/**
 * @class
 * Class that provides method for retrieving and acting on breakpoints passed
 * from CSS (using element pseudo content prop)
 */
export class BreakpointManager {
  static instances = [];
  static globalsInitialized = false;

  static _initializeGlobals() {
    if (BreakpointManager.globalsInitialized || !isBrowser()) {
      return;
    }
    window.addEventListener(getCoreEventName("pageResized"), () => {
      BreakpointManager.instances.forEach(i => i.update());
    });
    BreakpointManager.globalsInitialized = true;
  }
  static defaults = {
    element: null,
    valueFromPseudo: false,
    customProperty: wrapSettingString("cssvarPrefix", getDefaultCustomProperty),
    customPropertyOrder: wrapSettingString("cssvarPrefix", getDefaultCustomPropertyOrder),
    pseudoSelector: ":before",
    order: ["none", "small", "medium", "large"],
    debug: false
  };
  /**
   * @param {Object} config Configuration object
   * @param {Array} config.order Array of strings that correspond to the breakpoints setup in the styles, Breakpoints from smallest to largest, defaults to [none, small, medium, large]
   * @param {String} config.customProperty Property to grab breakpoint from (default is --breakpoint, prefixed by cssvarPrefix setting)
   * @param {String} config.customPropertyOrder Property to grab comma-separated breakpoint order from (default is --breakpoint-order, prefixed by cssvarPrefix setting). Used when config.order is not explicitly provided.
   * @param {Boolean} config.valueFromPseudo Use the legacy method of grabbing breakpoint from pseudo element, default uses custom property
   * @param {Node} config.element The element to retrieve active breakpoint from stylesheet. (default is html) For using the old pseudo method, adjust this to document.body
   * @param {String} config.pseudoSelector Change pseudo selector used to get the breakpoint from the pseudo's content property
   */
  constructor(config) {
    BreakpointManager._initializeGlobals();
    Object.assign(this, BreakpointManager.defaults, config);
    this.logger = new Logger("BreakpointManager", this);
    // Safely assign the default element if one wasn't passed in the config
    if (!this.element && typeof document !== "undefined") {
      this.element = document.documentElement;
    }
    if (!config?.order) {
      const cssOrder = this.getOrderInProperty();
      if (cssOrder) {
        this.order = cssOrder;
      } else if (!this.order) {
        this.order = BreakpointManager.defaults.order;
      }
    }
    this.active = null;
    this.previous = null;
    this.activeIndex = null;
    this.resizeDirection = null;
    this.previousIndex = null;
    this.breakpoints = {};
    this.onChangeCallbacks = [];
    this.order.forEach(n => this.breakpoints[n] = new Breakpoint(n, this));
    this.logger.info("Initialized", this);
    this.update(); // Run for the first time, then whenever browser resizes
    BreakpointManager.instances.push(this);
  }

  log(...msg) {
    this.logger.debug(...msg);
  }
  /**
   * Add a callback for every time a breakpoint changes
   * - Not recommended, possibly use to watch for changes, etc
   * - For more control use instance.at(name) with breakpoint methods
   * @param {Function} callback Function to call, passed one argument current instance which can be used to get information about breakpoints
   */
  onChange(callback) {
    this.onChangeCallbacks.push(callback);
  }
  /**
   * Remove change callback
   * @param {Function} callback Function to remove
   */
  removeOnChange(callback) {
    removeArrayElement(this.onChangeCallbacks, callback);
  }
  /**
   * Get breakpoint from a pseudo element
   */
  getBreakpointInPseudo() {
    return window.getComputedStyle(this.element, this.pseudoSelector).content.replace(/^"|"$/g, '');
  }
  /**
   * Get breakpoint from a custom property
   */
  getBreakpointInProperty() {
    return getComputedStyle(this.element).getPropertyValue(`${ this.customProperty }`).trim();
  }
  /**
   * Get breakpoint order array from a custom property (comma-separated list)
   * @return {Array|null} Parsed breakpoint order array, or null if unavailable/empty
   */
  getOrderInProperty() {
    if (!this.customPropertyOrder || !this.element || typeof getComputedStyle !== "function") {
      return null;
    }
    const value = getComputedStyle(this.element).getPropertyValue(`${ this.customPropertyOrder }`).trim();
    if (!value) {
      return null;
    }
    const order = value.split(",").map(name => name.trim()).filter(Boolean);
    return order.length ? order : null;
  }
  /**
   * Get breakpoint from element (design note: user could override prototype)
   */
  getBreakpoint() {
    if (this.valueFromPseudo) {
      return this.getBreakpointInPseudo();
    } else {
      return this.getBreakpointInProperty();
    }
  }
  /**
   * Updates the active breakpoint by checking the element and executes handlers on change
   */
  update() {
    const name = this.getBreakpoint();
    if (!name) {
      this.logger.error("Unable to get current breakpoint, maybe order is incorrect? Breakpoint check skipped!");
      return;
    }
    if (name === this.active) return;
    
    // Update active and cache last
    this.previous = this.active;
    this.previousIndex = this.activeIndex;

    const index = this.order.indexOf(name);
    this.active = name;
    this.activeIndex = index;
    // const activeBreakpoint = this.at(this.active);

    // For each breakpoint, set its directional status based on the active index.
    // This ensures the JS methods match the SCSS mixin behavior.
    this.order.forEach((bpName, bpIndex) => {
      const bp = this.breakpoints[bpName];
      const activeIndex = this.activeIndex;

      // at(NAME).min() is active if active breakpoint is >= NAME.
      bp._setDirection('min', bpIndex <= activeIndex);

      // at(NAME).max() is active if active breakpoint is < NAME.
      bp._setDirection('max', bpIndex > activeIndex);

      // at(NAME).only() is active if active breakpoint is == NAME.
      bp._setDirection('only', bpIndex === activeIndex);
    });

    // Set direction (extra info if needed)
    if (this.previousIndex !== null) {
      this.resizeDirection = this.previousIndex < index ? "up" : "down";
    }

    this.onChangeCallbacks.forEach(cb => cb(this));
  }
  /**
   * Get a breakpoint by key
   * @param {String} name The name of the breakpoint to get
   * @return {Breakpoint} Breakpoint to act on (see Breakpoint class)
   */
  at(name) {
    const bp = this.breakpoints[name];
    if (!name) {
      this.logger.error("Unable to find breakpoint for:", bp);
    }
    return bp;
  }
}
/**
 * @class
 * Used to handle a breakpoints direction's handler and state
 */
class BreakpointDirection {
  constructor(direction, breakpoint) {
    this.direction = direction; // String name (logging)
    this.active = false;
    this.on = [];
    this.off = []; // Triggered when direction has been set to active and then set to inactive (not on initial inactive)
    this.breakpoint = breakpoint; // Reference to parent
  }
  /**
   * Change the state of the direction
   */
  change(to) {
    if (this.active !== to) {
      if (to) this._call(true);
      else if (this.active) this._call(false); // Going from active to inactive
      this.active = to;
    }
  }
  /**
   * Calls all functions in handlers or
   */
  _call(forActive) {
    const handlers = forActive ? this.on : this.off;
    handlers.forEach(handler => handler());
    this.breakpoint._manager.logger.debug(`Handlers called (${ forActive ? "on" : "off" }): ${ this.direction }`);
  }
  /**
   * Returns handlers in normalized object format on/off
   */
  getHandlers(handler) {
    return typeof handler !== "object" ? { on: handler } : handler;
  }
  /**
   * Adds a handler for the direction, optionally use object to add off state handler
   * @param {Function|Object} handler Function to be executed when direction is active, read object description for on/off
   * @param {Function|Object} handler.on Function to be executed when direction is active
   * @param {Function|Object} handler.off Function to be executed when direction was active and is now changed to inactive
   */
  add(handler) {
    const handlers = this.getHandlers(handler);
    if (handlers.on) {
      this.on.push(handlers.on);
    }
    if (handlers.off) {
      this.off.push(handlers.off);
    }
    // Already active when handler was added, fire now
    if (this.active && handlers.on) {
      handlers.on();
      this.breakpoint._manager.logger.debug(`Handler called immediately: ${ this.direction }`, handlers.on);
    }
  }
  /**
   * Removes a handler
   */
  remove(handler) {
    const handlers = this.getHandlers(handler);
    if (handlers.on) {
      removeArrayElement(this.on, handlers.on);
    }
    if (handlers.off) {
      removeArrayElement(this.off, handlers.off);
    }
  }
}
/**
 * @class
 * Single breakpoint management
 */
class Breakpoint {
  constructor(name, manager) {
    this.directions = {
      max: new BreakpointDirection('max', this),
      min: new BreakpointDirection('min', this),
      only: new BreakpointDirection('only', this)
    };
    this._manager = manager; // Ref to parent class
    this.name = name;
  }
  /**
   * Private method used inrternally for managing direction activation
   * - Each direction manages it's own state and handlers
   * @param {String} direction The directional key
   * @param {Boolean} active State of that direction to set
   */
  _setDirection(direction, active) {
    this.directions[direction].change(active);
  }
  /**
   * Attach handler to be executed from the breakpoint and to all breakpoints below (inclusive).
   * This corresponds to a `max-width` media query in SCSS.
   * @param {Function} handler Handler to be executed
   */    
  max(handler) {
    this.directions.max.add(handler);
  }
  /**
   * Attach handler to be executed from the breakpoint and to all breakpoints above (inclusive).
   * This corresponds to a `min-width` media query in SCSS.
   * @param {Function} handler Handler to be executed
   */  
  min(handler) {
    this.directions.min.add(handler);
  }
  /**
   * Attach a handler to fire when the breakpoint is within the key
   * @param {Function} handler Handler to be executed
   */    
  only(handler) {
    this.directions.only.add(handler);
  }
  /**
   * Remove handler
   * @param {Function} handler Handler to be removed, extended on/off object style can be used
   * @param {String} direction Remove handler only from specified direction, else search all directions
   */      
  remove(handler, direction) {
    const directions = direction ? [ direction ] : ['max', 'min', 'only'];
    directions.forEach(d => {
      if (this.directions[d]) {
        this.directions[d].remove(handler);
      }
    });
  }
  
  log(...msg) {
    this._manager.logger.debug(`Breakpoint (${ this.name }):`, ...msg);
  }
}