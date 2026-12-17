/**
 * @module tooltip
 * @since 0.0.1
 * @updated 0.8.0 - Migrated to ComponentInstance with destroy() cleanup
 * @description Accessible hover and focus tooltips (`data-ulu-tooltip`) positioned dynamically with Floating UI, supporting inline text or HTML content from referenced DOM elements.
 */

import { ComponentInitializer, ComponentInstance } from "../core/component.js";
import { getUluEventName } from "../core/events.js";
import { createFloatingUi } from "../utils/floating-ui.js";
import { createElementFromHtml } from "@ulu/utils/browser/dom.js";
import { newId, ensureId } from "../utils/id.js";

/**
 * Tooltip Component Initializer
 */
export const initializer = new ComponentInitializer({ 
  type: "tooltip", 
  baseAttribute: "data-ulu-tooltip"
});

const attrBody = initializer.getAttribute("body");
const attrSelectorBody = initializer.attributeSelector("body");
const attrSelectorArrow = initializer.attributeSelector("arrow");

/**
 * Initialize default tooltip
 */
export function init() {
  initializer.init({
    coreEvents: ["pageModified"],
    withData: true,
    setup({ element: trigger, data, initialize }) {
      const options = typeof data === "object" && data !== null ? data : {};
      if (typeof data === "string") {
        options.content = data;
      }
      const instance = new Tooltip({ trigger }, options);
      if (!instance.destroyed) {
        initialize(instance);
      }
    }
  });
}

/**
 * Tooltip
 * - Provides basic tooltip functionality
 * - Uses floating UI for positioning
 */
export class Tooltip extends ComponentInstance {
  /**
   * Defaults options
   */
  static defaults = {
    /**
     * Should the tooltip and content be linked accessibly
     * - Note tooltips can only apply to interactive elements! (ie button, input, role="...", etc)
     * @type {Boolean}
     */
    accessible: true,
    /**
     * String/markup to insert into tooltip display
     * @type {String}
     */
    content: null,
    openClass: "is-active",
    contentClass: "",
    isHtml: false,
    /**
     * Pull content from pre-existing content on page 
     * @type {String|Node}
     */
    fromElement: null,
    /**
     * If used on a link that is an anchor link it will display the content of the anchor like fromElement
     */
    fromAnchor: false,
    /**
     * Move the content to the bottom of the document
     * @type {Boolean}
     */
    endOfDocument: true,
    /**
     * Events to show tooltip on
     * @type {Array.<String>}
     */    
    showEvents: ["pointerenter", "focus"],
    /**
     * Events to hide tooltip on
     * @type {Array.<String>}
     */
    hideEvents: ["pointerleave", "blur"],
    /**
     * Delay when using the directive
     * @type {Number}
     */
    delay: 500,
    /**
     * Template for the content display
     */
    template(_config) {
      return `
        <div class="popover popover--tooltip">
          <div class="popover__inner" ${ attrBody }>
          </div>
          <span class="popover__arrow" data-ulu-tooltip-arrow></span>
        </div>
      `;
    },
    /**
     * Callback when tooltip is shown or hidden
     * @type {Function}
     */
    onChange(_ctx) {
      // do something
    }
  };
  static defaultFloatingOptions = {
    // strategy: "fixed"
  };
  constructor(elements, userOptions, floatingOptions) {
    super({
      type: "tooltip",
      name: "Tooltip",
      element: elements?.trigger || null,
      options: userOptions
    });
    const { trigger } = elements || {};
    if (!trigger) {
      this.logger.error("missing required trigger");
      this.destroy();
      return;
    }
    this.floatingOptions = Object.assign({}, Tooltip.defaultFloatingOptions, floatingOptions);
    this.elements = { ...elements };
    this.handlers = {};
    this._showTimer = null;
    this.isOpen = false;
    ensureId(trigger);
    this.setup();
  }
  setup() {
    this.createContentElement();
    this.attachHandlers();
    this.setupAccessibility();
  }
  setupAccessibility() {
    const { trigger, content } = this.elements;
    const { accessible } = this.options;
    if (!accessible) return;
    trigger.setAttribute("aria-describedby", content.id);
  }
  destroy() {
    if (this.destroyed) return;
    if (this._showTimer) {
      clearTimeout(this._showTimer);
      this._showTimer = null;
    }
    this.destroyFloatingInstance();
    if (this.elements?.content?.parentNode) {
      this.elements.content.parentNode.removeChild(this.elements.content);
    }
    if (this.options.accessible && this.elements?.trigger) {
      this.elements.trigger.removeAttribute("aria-describedby");
    }
    super.destroy();
  }
  getInnerContent() {
    const { fromElement, content, isHtml, fromAnchor } = this.options;
    if (content) {
      return content;
    } else if (fromElement || fromAnchor) {
      const element = fromAnchor ? this.getAnchorElement() : document.querySelector(fromElement);
      if (element) {
        return isHtml ? element.innerHTML : element.innerText;
      } else {
        return "";
      }
    } else {
      this.logger.error("Could not resolve inner content");
    }
  }
  getAnchorElement() {
    const { trigger } = this.elements;
    const { href } = trigger;
    const id = href ? href.split("#")[1] : null;
    const element = id ? document.getElementById(id) : null;
    if (!element) {
      this.logger.error("Unable to get 'fromAnchor' element", trigger);
    }
    return element;
  }
  createContentElement() {
    const { options } = this;
    const content = createElementFromHtml(options.template(options));
    const body = content.querySelector(attrSelectorBody);
    const innerContent = this.getInnerContent();
    if (options.isHtml) {
      body.innerHTML = innerContent;
    } else {
      body.textContent = innerContent;
    }
    content.id = newId();
    if (options.contentClass) {
      content.classList.add(options.contentClass);
    }
    
    this.elements.content = content;
    this.elements.contentArrow = content.querySelector(attrSelectorArrow);
    document.body.appendChild(content);
  }
  attachHandlers() {
    const { trigger } = this.elements;
    const { showEvents, hideEvents, delay } = this.options;

    const onShow = (event) => {
      if (this._showTimer) return;
      this._showTimer = setTimeout(() => {
        this._showTimer = null;
        this.show(event);
      }, delay);
    };

    const onHide = (event) => {
      if (this._showTimer) {
        clearTimeout(this._showTimer);
        this._showTimer = null;
      }
      this.hide(event);
    };
    const onDocumentKeydown = (event) => {
      if (event.key === "Escape") {
        this.hide(event);
      }
    };
    showEvents.forEach(name => {
      this.on(trigger, name, onShow);
    });
    hideEvents.forEach(name => {
      this.on(trigger, name, onHide);
    });
    this.on(document, "keydown", onDocumentKeydown);
    this.handlers = { onShow, onHide, onDocumentKeydown };
  }
  destroyHandlers() {
    const { trigger } = this.elements || {};
    const { onShow, onHide, onDocumentKeydown } = this.handlers || {};
    const { showEvents, hideEvents } = this.options;
    if (trigger && onShow) {
      showEvents.forEach(name => {
        trigger.removeEventListener(name, onShow);
      });
    }
    if (trigger && onHide) {
      hideEvents.forEach(name => {
        trigger.removeEventListener(name, onHide);
      });
    }
    if (onDocumentKeydown) {
      document.removeEventListener("keydown", onDocumentKeydown);
    }
  }
  setState(isOpen, event) {
    const ctx = { 
      instance: this, 
      isOpen, 
      event 
    };
    const { trigger, content } = this.elements;
    const { openClass } = this.options;
    const setClass = el => el.classList[isOpen ? "add" : "remove"](openClass);
    // trigger.setAttribute("aria-expanded", isOpen ? "true" : "false");
    setClass(trigger);
    setClass(content);
    this.isOpen = isOpen;
    this.options.onChange(ctx);
    this.emit("change", ctx, trigger);
    this.destroyFloatingInstance();
    if (isOpen) {
      this.createFloatingInstance();
    }
  }
  createEvent(name, detail) {
    return new CustomEvent(getUluEventName("tooltip:" + name), { detail });
  }
  createFloatingInstance() {
    this.floatingCleanup = createFloatingUi(this.elements, this.floatingOptions);
  }
  destroyFloatingInstance() {
    if (this.floatingCleanup) {
      this.floatingCleanup(); 
      this.floatingCleanup = null;
    }
  }
  show(event) {
    this.setState(true, event);
  }
  hide(event) {
    this.setState(false, event);
  }
}