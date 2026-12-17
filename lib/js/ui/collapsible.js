/**
 * @module collapsible
 * @since 0.1.0-beta.0
 * @updated 0.8.0 - Migrated to ComponentInstance with destroy() cleanup
 * @description Foundational accessible disclosure class managing trigger/content ARIA attributes, keyboard dismissal, focusout handling, and active state classes.
 */

import { ComponentInstance } from "../core/component.js";
import { getUluEventName } from "../core/events.js";
import { ensureId } from "../utils/id.js";

/**
 * Class for accessible hide/show components
 */
export class Collapsible extends ComponentInstance {
  static defaults = {
    clickOutsideCloses: false,
    // oneOpenPerContext: false, // This should be another module that manages instances within a context (accordions)
    // clickWithinCloses: false, // Not sure how this was used but seems like it should be separate
    focusoutCloses: false,
    escapeCloses: false,
    /**
     * The module won't attach the handlers (you need to do it yourself)
     */
    selfManaged: false,
    
    /**
     * This collapsible starts in open state
     */
    startOpen: false,
    /**
     * Open/active state class
     */
    openClass: "is-active",
    /**
     * Output debug info
     */
    debug: false,
    onChange(_ctx) {
      // do something
    }
  };
  /**
   * @param {Object} elements Elements object 
   * @param {Node} elements.trigger Trigger button/element that opens/closes collapsible
   * @param {Node} elements.content The content element that the trigger reveals
   * @param {Object} config Configuration options (see defaults)
   * @returns {Object} Collapsible instance
   */
  constructor(elements, config) {
    super({
      type: "collapsible",
      name: "Collapsible",
      element: elements?.trigger || null,
      options: config
    });
    this.elements = elements || {};
    const { trigger, content } = this.elements;
    if (!trigger || !content) {
      this.logger.error("missing required elements (trigger or content)");
      this.destroy();
      return;
    }
    this.isOpen = false;
    this.handlers = {}; // Spot to cache event handlers
    ensureId(trigger);
    ensureId(content);
    this.logger.info("Initialized", this);
    if (!this.options.selfManaged) {
      this.attachHandlers();
    }
    this.setup();
  }
  attachHandlers() {
    const { trigger, content } = this.elements;
    const { focusoutCloses } = this.options;
    this.clickHandler = event => {
      this.onClick(event);
    };
    this.focusoutHandler = (event) => {
      if (focusoutCloses) {
        // If closing on focus out we attach one-time event to 
        // see which element is focused next (in between focusout and focusin 
        // it's the body) so doing the logic in focusout won't work
        this.on(document, "focusin", () => {
          if (!content.contains(document.activeElement)) {
            this.close(event);
          }
        }, { once: true });
      }
    };
    this.on(trigger, "click", this.clickHandler);
    this.on(content, "focusout", this.focusoutHandler);
  }
  removeHandlers() {
    const { trigger, content } = this.elements;
    if (trigger && this.clickHandler) {
      trigger.removeEventListener("click", this.clickHandler);
    }
    if (content && this.focusoutHandler) {
      content.removeEventListener("focusout", this.focusoutHandler);
    }
  }
  onClick(event) {
    this.toggle(event);
  }
  destroy() {
    if (this.destroyed) return;
    this.removeHandlers();
    this.destroyTemporaryHandlers();
    super.destroy();
  }
  debugLog(...msgs) {
    this.logger.debug(...msgs);
  }
  setup() {
    const { trigger, content } = this.elements;
    const { startOpen } = this.options;
    trigger.setAttribute("role", "button");
    trigger.setAttribute("aria-controls", content.id);
    content.setAttribute("aria-labelledby", trigger.id);
    this.setState(startOpen);
  }
  createEvent(name, detail) {
    return new CustomEvent(getUluEventName("collapsible:" + name), { detail });
  }
  setState(isOpen, event) {
    const ctx = { 
      collapsible: this, 
      isOpen, 
      event 
    };
    this.logger.debug("Set state", ctx);
    const { trigger, content } = this.elements;
    const { openClass } = this.options;
    const setClass = el => el.classList[isOpen ? "add" : "remove"](openClass);
    trigger.setAttribute("aria-expanded", isOpen ? "true" : "false");
    setClass(trigger);
    setClass(content);
    this.isOpen = isOpen;
    this.options.onChange(ctx);
    this.emit("change", ctx, trigger);
    if (isOpen) {
      this.setupTemporaryHandlers();
    } else {
      this.destroyTemporaryHandlers();
    }
  }
  /**
   * Setup handlers needed for closing once open
   */
  setupTemporaryHandlers() {
    const { content, trigger } = this.elements;
    const { clickOutsideCloses, escapeCloses } = this.options;
    const onDocumentClick = (event) => {
      const { target } = event;
      const inTrigger = trigger.contains(target);
      const inContent = content.contains(target);
      if (clickOutsideCloses && !inTrigger && !inContent) {
        this.close(event);
      }
    };
    const onDocumentKeydown = (event) => {
      if (escapeCloses && event.key === "Escape") {
        this.close(event);
      }
    };
    document.addEventListener("click", onDocumentClick);
    document.addEventListener("keydown", onDocumentKeydown);
    this.handlers.onDocumentClick = onDocumentClick;
    this.handlers.onDocumentKeydown = onDocumentKeydown;
  }
  /**
   * Destroy handlers attached for closing once open
   */
  destroyTemporaryHandlers() {
    if (!this.handlers) return;
    const { onDocumentClick, onDocumentKeydown } = this.handlers;
    if (onDocumentClick) {
      document.removeEventListener("click", onDocumentClick);
      this.handlers.onDocumentClick = null;
    }
    if (onDocumentKeydown) {
      document.removeEventListener("keydown", onDocumentKeydown);
      this.handlers.onDocumentKeydown = null;
    }
  }
  open(event) {
    this.setState(true, event);
  }
  close(event) {
    this.setState(false, event);
  }
  toggle(event) {
    this.setState(!this.isOpen, event);
  }

  // This is removed because I think it's not useful, users should keep references
  // Static Methods for managing instances of this class
  // static instances = [];
  // /**
  //  * Get collapsible instance by trigger element
  //  * @param {Node|String} trigger Trigger node or trigger ID
  //  */
  // static getInstance(trigger) {
  //   return Collapsible.instances.find(c => typeof trigger === "string" ? 
  //     c.elements.trigger.id === trigger : 
  //     c.elements.trigger === trigger
  //   );
  // }
  // static removeInstance(instance) {
  //   const index = Collapsible.instances.findIndex(c => c === instance);
  //   if (index > -1) {
  //     Collapsible.instances.splice(index, 1);
  //   }
  // }
}