/**
 * @module drilldown
 * @description General-purpose, N-level stacking drilldown navigation behavior (`data-ulu-drilldown`) with accessible `inert` management, focus restoration, directional slide state classes, and `<dialog>` close reset integration.
 */

import { ComponentInitializer } from "../core/component.js";
import { createUluEvent, getUluEventName } from "../core/events.js";
import { Logger } from "../core/logger.js";

const logger = new Logger("Drilldown");

/**
 * Drilldown Component Initializer
 */
export const initializer = new ComponentInitializer({
  type: "drilldown",
  baseAttribute: "data-ulu-drilldown",
});

/**
 * WeakMap of active Drilldown instances keyed by container element
 * @type {WeakMap<HTMLElement, Drilldown>}
 */
export const instances = new WeakMap();

/**
 * Default configuration options for Drilldown
 * @type {Object}
 */
export const defaults = {
  /**
   * Panel ID to start on. If null, defaults to the first panel in DOM order.
   * @type {String|null}
   */
  initial: null,
  /**
   * Automatically reset to the initial panel when an ancestor `<dialog>` emits `ulu:dialog:close`.
   * @type {Boolean}
   */
  resetOnDialogClose: true,
  /**
   * Manage focus when transitioning between panels.
   * @type {Boolean}
   */
  manageFocus: true,
  /**
   * Transition direction/animation class handling.
   * When true, sets direction state attributes/classes for CSS transitions.
   * @type {Boolean}
   */
  animate: true,
  /**
   * CSS class names for component states
   * @type {Object}
   */
  classes: {
    active: "is-active",
    exiting: "is-exiting",
    forward: "is-forward",
    backward: "is-backward",
  },
};

// Current default options (can be updated via setDefaults)
let currentDefaults = {
  ...defaults,
  classes: { ...defaults.classes },
};

/**
 * Override default options for future Drilldown instances
 * @param {Object} options Option overrides to merge into defaults
 */
export function setDefaults(options = {}) {
  currentDefaults = {
    ...currentDefaults,
    ...options,
    classes: {
      ...currentDefaults.classes,
      ...(options.classes || {}),
    },
  };
}

/**
 * Initialize all `[data-ulu-drilldown]` containers in the document.
 * Safe to call multiple times; listens for the `pageModified` core event.
 */
export function init() {
  initializer.init({
    coreEvents: ["pageModified"],
    withData: true,
    setup({ element, data, initialize }) {
      if (instances.has(element)) return;
      const options = typeof data === "object" && data !== null ? data : {};
      new Drilldown(element, options);
      initialize();
    },
  });
}

const FOCUSABLE_SELECTOR = [
  "a[href]",
  "button:not([disabled])",
  "input:not([disabled])",
  "select:not([disabled])",
  "textarea:not([disabled])",
  "[tabindex]:not([tabindex=\"-1\"])",
].join(", ");

/**
 * Check if the user prefers reduced motion (safe for SSR / non-browser environments)
 * @returns {Boolean}
 */
function prefersReducedMotion() {
  if (typeof window === "undefined" || typeof window.matchMedia !== "function") {
    return false;
  }
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

/**
 * Parse the maximum CSS transition duration in milliseconds for an element
 * @param {HTMLElement} element Element to inspect
 * @returns {Number} Duration in milliseconds
 */
function getTransitionDurationMs(element) {
  if (typeof window === "undefined" || typeof window.getComputedStyle !== "function") {
    return 0;
  }
  const style = window.getComputedStyle(element);
  const raw = style?.transitionDuration || "";
  if (!raw) return 0;

  return raw.split(",").reduce((max, part) => {
    const trimmed = part.trim();
    const num = parseFloat(trimmed);
    if (Number.isNaN(num) || num <= 0) return max;
    const ms = trimmed.endsWith("ms") ? num : num * 1000;
    return Math.max(max, ms);
  }, 0);
}

/**
 * Escape a string for safe use inside a CSS attribute selector value
 * @param {String} value Raw attribute value
 * @returns {String}
 */
function escapeAttrValue(value) {
  if (typeof CSS !== "undefined" && typeof CSS.escape === "function") {
    return CSS.escape(value);
  }
  return String(value).replace(/["\\]/g, "\\$&");
}

/**
 * Drilldown component class managing a navigable stack of panels
 */
export class Drilldown {
  /**
   * Create a Drilldown instance
   * @param {HTMLElement} container Root drilldown container element
   * @param {Object} [userOptions={}] Configuration options
   */
  constructor(container, userOptions = {}) {
    if (!container) {
      logger.error("Missing container element.");
      return;
    }

    this.container = container;
    this.options = {
      ...currentDefaults,
      ...userOptions,
      classes: {
        ...currentDefaults.classes,
        ...(userOptions?.classes || {}),
      },
    };

    /**
     * Map of panel ID to panel element
     * @type {Map<String, HTMLElement>}
     */
    this.panels = new Map();

    /**
     * Active navigation stack of panel IDs (root first, active panel last)
     * @type {Array<String>}
     */
    this.stack = [];

    this._triggers = new Map();
    this._exitingCleanup = new Map();
    this._dialog = null;

    this._panelAttr = initializer.getAttribute("panel");
    this._parentAttr = initializer.getAttribute("parent");
    this._targetAttr = initializer.getAttribute("target");
    this._backAttr = initializer.getAttribute("back");
    this._focusAttr = initializer.getAttribute("focus");
    this._directionAttr = initializer.getAttribute("direction");

    this._handleClick = this._handleClick.bind(this);
    this._handleDialogClose = this._handleDialogClose.bind(this);

    this._collectPanels();

    if (this.panels.size === 0) {
      logger.warn("No drilldown panels found inside container.", container);
      return;
    }

    const firstId = this.panels.keys().next().value;
    let initialId = firstId;

    if (this.options.initial) {
      if (this.panels.has(this.options.initial)) {
        initialId = this.options.initial;
      } else {
        logger.warn(`Initial panel "${ this.options.initial }" not found; falling back to "${ firstId }".`);
      }
    }

    this._initialId = initialId;
    this.stack = this._buildStackFor(initialId);
    this._initialStack = [...this.stack];

    this._applyPanelStates(this.activeId);

    this.container.addEventListener("click", this._handleClick);

    if (this.options.resetOnDialogClose) {
      this._dialog = this.container.closest("dialog");
      if (this._dialog) {
        this._dialog.addEventListener(getUluEventName("dialog:close"), this._handleDialogClose);
      }
    }

    instances.set(this.container, this);
  }

  /**
   * Currently active panel ID
   * @type {String|null}
   */
  get activeId() {
    return this.stack.length > 0 ? this.stack[this.stack.length - 1] : null;
  }

  /**
   * Currently active panel element
   * @type {HTMLElement|null}
   */
  get activePanel() {
    const id = this.activeId;
    return id ? (this.panels.get(id) || null) : null;
  }

  /**
   * Collect direct-scope panels belonging to this drilldown instance
   * @private
   */
  _collectPanels() {
    const baseSelector = initializer.attributeSelector();
    const panelSelector = initializer.attributeSelector("panel");
    const candidates = this.container.querySelectorAll(panelSelector);

    candidates.forEach((panel) => {
      // Ignore panels belonging to a nested drilldown container
      const owningContainer = panel.closest(baseSelector);
      if (owningContainer && owningContainer !== this.container) {
        return;
      }
      const id = panel.getAttribute(this._panelAttr);
      if (!id) {
        logger.warn("Drilldown panel is missing an ID value.", panel);
        return;
      }
      this.panels.set(id, panel);
    });
  }

  /**
   * Build the navigation stack for a given panel ID by walking `data-ulu-drilldown-parent` ancestors
   * @private
   * @param {String} panelId Target panel ID
   * @returns {Array<String>} Ordered stack from root to `panelId`
   */
  _buildStackFor(panelId) {
    const chain = [];
    const visited = new Set();
    let current = panelId;

    while (current && this.panels.has(current) && !visited.has(current)) {
      visited.add(current);
      chain.unshift(current);
      const panel = this.panels.get(current);
      const parentId = panel.getAttribute(this._parentAttr);
      current = parentId && this.panels.has(parentId) ? parentId : null;
    }

    return chain;
  }

  /**
   * Apply active/inert/aria-hidden states across all panels without animation
   * @private
   * @param {String} activeId Panel ID that should be active
   */
  _applyPanelStates(activeId) {
    const { classes } = this.options;
    this.panels.forEach((panel, id) => {
      const isActive = id === activeId;
      panel.classList.toggle(classes.active, isActive);
      panel.classList.remove(classes.exiting);
      panel.inert = !isActive;
      if (isActive) {
        panel.removeAttribute("aria-hidden");
      } else {
        panel.setAttribute("aria-hidden", "true");
      }
    });
  }

  /**
   * Handle delegated clicks on target and back triggers
   * @private
   * @param {MouseEvent} event Click event
   */
  _handleClick(event) {
    const baseSelector = initializer.attributeSelector();
    const targetBtn = event.target.closest(initializer.attributeSelector("target"));
    if (targetBtn && this.container.contains(targetBtn)) {
      const owner = targetBtn.closest(baseSelector);
      if (!owner || owner === this.container) {
        const targetId = targetBtn.getAttribute(this._targetAttr);
        if (targetId) {
          this.push(targetId, { trigger: targetBtn });
        }
        return;
      }
    }

    const backBtn = event.target.closest(initializer.attributeSelector("back"));
    if (backBtn && this.container.contains(backBtn)) {
      const owner = backBtn.closest(baseSelector);
      if (!owner || owner === this.container) {
        const targetId = backBtn.getAttribute(this._backAttr);
        this.back(targetId ? { targetId } : {});
      }
    }
  }

  /**
   * Handle ancestor dialog close event by silently resetting to the initial panel
   * @private
   */
  _handleDialogClose() {
    this.reset({ animate: false, focus: false });
  }

  /**
   * Navigate forward to a child panel and push it onto the stack
   * @param {String} panelId Target panel ID
   * @param {Object} [options={}] Navigation options
   * @param {HTMLElement} [options.trigger] Trigger element to restore focus to on back
   * @param {Boolean} [options.animate] Override `animate` option for this transition
   * @param {Boolean} [options.focus] Override `manageFocus` option for this transition
   * @returns {Boolean} True if navigation occurred
   */
  push(panelId, options = {}) {
    if (!this.panels.has(panelId)) {
      logger.warn(`Cannot push unknown panel "${ panelId }".`);
      return false;
    }
    if (panelId === this.activeId) {
      return false;
    }

    const previousId = this.activeId;
    const previousPanel = this.activePanel;

    const trigger = options.trigger || (
      previousPanel && typeof document !== "undefined" && previousPanel.contains(document.activeElement)
        ? document.activeElement
        : null
    );

    if (trigger) {
      this._triggers.set(panelId, trigger);
    }

    this.stack.push(panelId);

    this._transition({
      previousId,
      currentId: panelId,
      direction: "forward",
      animate: options.animate,
      focus: options.focus,
    });

    return true;
  }

  /**
   * Navigate backward by popping the top panel off the stack (or returning to a specific panel ID)
   * @param {Object|String} [options={}] Navigation options or a specific target panel ID
   * @param {String} [options.targetId] Specific panel ID to navigate back to
   * @param {Boolean} [options.animate] Override `animate` option for this transition
   * @param {Boolean} [options.focus] Override `manageFocus` option for this transition
   * @returns {Boolean} True if navigation occurred
   */
  back(options = {}) {
    const opts = typeof options === "string" ? { targetId: options } : options;
    const previousId = this.activeId;
    let poppedId = previousId;

    if (opts.targetId) {
      if (!this.panels.has(opts.targetId)) {
        logger.warn(`Cannot navigate back to unknown panel "${ opts.targetId }".`);
        return false;
      }
      if (opts.targetId === previousId) {
        return false;
      }
      const existingIndex = this.stack.lastIndexOf(opts.targetId);
      if (existingIndex !== -1) {
        poppedId = this.stack[existingIndex + 1] || previousId;
        this.stack = this.stack.slice(0, existingIndex + 1);
      } else {
        this.stack = this._buildStackFor(opts.targetId);
      }
    } else {
      if (this.stack.length <= 1) {
        return false;
      }
      poppedId = this.stack.pop();
    }

    const currentId = this.activeId;

    this._transition({
      previousId,
      currentId,
      poppedId,
      direction: "backward",
      animate: opts.animate,
      focus: opts.focus,
    });

    return true;
  }

  /**
   * Jump directly to a panel, rebuilding the stack via `data-ulu-drilldown-parent` chains
   * @param {String} panelId Target panel ID
   * @param {Object} [options={}] Navigation options
   * @param {String} [options.direction="none"] Transition direction ("forward" | "backward" | "none")
   * @param {Boolean} [options.animate=false] Whether to animate the jump
   * @param {Boolean} [options.focus] Override `manageFocus` option for this transition
   * @returns {Boolean} True if navigation occurred
   */
  goTo(panelId, options = {}) {
    if (!this.panels.has(panelId)) {
      logger.warn(`Cannot goTo unknown panel "${ panelId }".`);
      return false;
    }
    if (panelId === this.activeId) {
      return false;
    }

    const previousId = this.activeId;
    this.stack = this._buildStackFor(panelId);
    this._triggers.clear();

    this._transition({
      previousId,
      currentId: panelId,
      direction: options.direction || "none",
      animate: options.animate ?? false,
      focus: options.focus,
    });

    return true;
  }

  /**
   * Reset back to the initial panel and initial stack
   * @param {Object} [options={}] Reset options
   * @param {Boolean} [options.animate=false] Whether to animate the reset
   * @param {Boolean} [options.focus=false] Whether to move focus on reset
   * @returns {Boolean} True if state changed
   */
  reset(options = {}) {
    const previousId = this.activeId;
    const stackChanged = (
      this.stack.length !== this._initialStack.length ||
      this.stack.some((id, index) => id !== this._initialStack[index])
    );

    this.stack = [...this._initialStack];
    this._triggers.clear();

    if (previousId === this._initialId && !stackChanged) {
      return false;
    }

    if (previousId === this._initialId) {
      return true;
    }

    this._transition({
      previousId,
      currentId: this._initialId,
      direction: "reset",
      animate: options.animate ?? false,
      focus: options.focus ?? false,
    });

    return true;
  }

  /**
   * Coordinate panel visibility, inert states, animation classes, focus, and change event
   * @private
   * @param {Object} params Transition parameters
   */
  _transition({ previousId, currentId, poppedId, direction, animate, focus }) {
    const { classes } = this.options;
    const previousPanel = previousId ? (this.panels.get(previousId) || null) : null;
    const currentPanel = currentId ? (this.panels.get(currentId) || null) : null;
    const shouldAnimate = Boolean(
      (animate ?? this.options.animate) &&
      (direction === "forward" || direction === "backward") &&
      !prefersReducedMotion()
    );

    this._clearAllExiting();

    // Update direction state on container
    this.container.classList.remove(classes.forward, classes.backward);
    if (shouldAnimate && direction === "forward") {
      this.container.classList.add(classes.forward);
      this.container.setAttribute(this._directionAttr, "forward");
    } else if (shouldAnimate && direction === "backward") {
      this.container.classList.add(classes.backward);
      this.container.setAttribute(this._directionAttr, "backward");
    } else {
      this.container.removeAttribute(this._directionAttr);
    }

    // Immediately mark outgoing and inactive panels as inert and hidden from assistive tech
    this.panels.forEach((panel, id) => {
      if (id === currentId) {
        panel.inert = false;
        panel.removeAttribute("aria-hidden");
        panel.classList.remove(classes.exiting);
        panel.classList.add(classes.active);
      } else {
        panel.inert = true;
        panel.setAttribute("aria-hidden", "true");
        panel.classList.remove(classes.active);
        if (panel !== previousPanel) {
          panel.classList.remove(classes.exiting);
        }
      }
    });

    // Apply exiting class to outgoing panel when animating
    if (shouldAnimate && previousPanel) {
      previousPanel.classList.add(classes.exiting);
      this._scheduleExitCleanup(previousPanel);
    }

    // Focus management
    const shouldFocus = focus ?? this.options.manageFocus;
    if (shouldFocus && currentPanel) {
      if (direction === "backward") {
        this._focusOnBack(currentPanel, poppedId || previousId);
      } else {
        this._focusInPanel(currentPanel);
      }
    }

    // Dispatch change event
    this.container.dispatchEvent(createUluEvent("drilldown:change", {
      instance: this,
      previousId,
      currentId,
      previousPanel,
      currentPanel,
      direction,
      stack: [...this.stack],
    }));
  }

  /**
   * Schedule removal of the exiting class after the outgoing panel's CSS transition finishes.
   * Immediately cleans up if no transition is active (e.g. 0s duration, reduced motion, or JSDOM/Happy DOM).
   * @private
   * @param {HTMLElement} panel Outgoing panel element
   */
  _scheduleExitCleanup(panel) {
    const { classes } = this.options;
    const durationMs = getTransitionDurationMs(panel);

    if (durationMs <= 0) {
      panel.classList.remove(classes.exiting);
      return;
    }

    // If Web Animations API is available and no animations/transitions were started, clean up immediately
    if (typeof panel.getAnimations === "function" && panel.getAnimations().length === 0) {
      panel.classList.remove(classes.exiting);
      return;
    }

    const cleanup = () => {
      const entry = this._exitingCleanup.get(panel);
      if (!entry) return;
      panel.removeEventListener("transitionend", entry.onEnd);
      clearTimeout(entry.timer);
      this._exitingCleanup.delete(panel);
      panel.classList.remove(classes.exiting);
    };

    const onEnd = (event) => {
      if (event.target === panel) {
        cleanup();
      }
    };

    const timer = setTimeout(cleanup, durationMs + 50);
    panel.addEventListener("transitionend", onEnd);
    this._exitingCleanup.set(panel, { onEnd, timer, cleanup });
  }

  /**
   * Immediately finish and clean up any in-flight exiting panels
   * @private
   */
  _clearAllExiting() {
    this._exitingCleanup.forEach((entry) => entry.cleanup());
    this._exitingCleanup.clear();
  }

  /**
   * Move focus into an incoming panel following priority order
   * @private
   * @param {HTMLElement} panel Target panel element
   */
  _focusInPanel(panel) {
    const explicitFocus = panel.querySelector(initializer.attributeSelector("focus"));
    if (explicitFocus) {
      explicitFocus.focus();
      return;
    }

    const backBtn = panel.querySelector(initializer.attributeSelector("back"));
    if (backBtn) {
      backBtn.focus();
      return;
    }

    const firstFocusable = panel.querySelector(FOCUSABLE_SELECTOR);
    if (firstFocusable) {
      firstFocusable.focus();
      return;
    }

    if (!panel.hasAttribute("tabindex")) {
      panel.setAttribute("tabindex", "-1");
    }
    panel.focus();
  }

  /**
   * Restore focus when navigating backward to a parent panel
   * @private
   * @param {HTMLElement} panel Now-active parent panel element
   * @param {String} poppedId ID of the panel that was popped
   */
  _focusOnBack(panel, poppedId) {
    if (poppedId) {
      const savedTrigger = this._triggers.get(poppedId);
      this._triggers.delete(poppedId);
      if (savedTrigger && panel.contains(savedTrigger)) {
        savedTrigger.focus();
        return;
      }

      const matchingTrigger = panel.querySelector(
        `[${ this._targetAttr }="${ escapeAttrValue(poppedId) }"]`
      );
      if (matchingTrigger) {
        matchingTrigger.focus();
        return;
      }
    }

    this._focusInPanel(panel);
  }

  /**
   * Tear down listeners, timers, state attributes, and instance registration
   */
  destroy() {
    this._clearAllExiting();
    this.container.removeEventListener("click", this._handleClick);

    if (this._dialog) {
      this._dialog.removeEventListener(getUluEventName("dialog:close"), this._handleDialogClose);
      this._dialog = null;
    }

    const { classes } = this.options;
    this.container.classList.remove(classes.forward, classes.backward);
    this.container.removeAttribute(this._directionAttr);
    this.container.removeAttribute(initializer.getAttribute("init"));

    this.panels.forEach((panel) => {
      panel.classList.remove(classes.active, classes.exiting);
      panel.inert = false;
      panel.removeAttribute("aria-hidden");
    });

    this._triggers.clear();
    instances.delete(this.container);
  }
}

