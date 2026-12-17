/**
 * @module overflow-scroller
 * @since 0.0.1
 * @updated 0.8.0 - Migrated to ComponentInstance with destroy() cleanup
 * @description Manages horizontally scrollable tracks by injecting accessible previous/next control buttons and updating their disabled states based on scroll position.
 */
/**
 * @todo - Need to have scroll handler check scroll position
 * @todo - Determine if controls should be visible
 * @todo - Make the amount the scroll controls move forward or backward based on amount or function
 *         the user can use this to increment by a certain number of items
 * @todo - Provide accessible names to buttons but don't worry about hiding these from screenreaders
 * @todo - Document that user could use something like [https://github.com/LachlanArthur/scroll-snap-api/tree/master/src] to have it go between items
 * 
 */
import { ComponentInstance } from "../core/component.js";
import { wrapSettingString } from "../core/settings.js";
import { hasRequiredProps } from "@ulu/utils/object.js";
import { getCoreEventName } from "../core/events.js";
const requiredElements = [
  "track", 
  "controls"
];
const hasRequiredElements = hasRequiredProps(requiredElements);
export class OverflowScroller extends ComponentInstance {
  static defaults = {
    namespace: "OverflowScroller",
    events: {},
    horizontal: true,
    offsetStart: 100,
    offsetEnd: 100,
    amount: "auto",
    buttonClasses: ["button", "button--icon"],
    iconClassPrevious: wrapSettingString("iconClassPrevious"),
    iconClassNext: wrapSettingString("iconClassNext"),
  }
  constructor(elements, config) {
    super({
      type: "overflow-scroller",
      name: "OverflowScroller",
      element: elements?.track || null,
      options: config
    });
    if (!elements || !hasRequiredElements(elements)) {
      this.logger.error("Missing a required Element");
      this.destroy();
      return;
    }
    this.elements = {
      ...elements,
      ...this.createControls(elements.controls)
    };
    this.nextEnabled = true;
    this.previousEnabled = true;
    this.scrollHandler = (e) => this.onScroll(e);
    this.on(this.elements.track, "scroll", this.scrollHandler, { passive: true });
    
    this.updateHandler = () => this.update();
    this.on(document, getCoreEventName("pageResized"), this.updateHandler);
    this.on(document, getCoreEventName("pageModified"), this.updateHandler);

    this.checkOverflow();
    this.onScroll();
  }
  checkOverflow() {
    const { track } = this.elements;
    this.hasOverflow = track.scrollWidth > track.clientWidth;
  }
  update() {
    this.checkOverflow();
    this.onScroll();
  }
  createControls(context) {
    const controls = document.createElement('ul');
    const previousItem = document.createElement("li");
    const nextItem = document.createElement("li");
    const previous = this.createControlButton("previous");
    const next = this.createControlButton("next");
    const itemClass = this.getClass("controls-item");
    nextItem.classList.add(itemClass);
    nextItem.classList.add(itemClass + "--next");
    previousItem.classList.add(itemClass);
    previousItem.classList.add(itemClass + "--previous");
    controls.classList.add(this.getClass("controls"));
    previousItem.appendChild(previous);
    nextItem.appendChild(next);
    controls.appendChild(previousItem);
    controls.appendChild(nextItem);
    this.on(previous, "click", this.previous.bind(this));
    this.on(next, "click", this.next.bind(this));
    context.appendChild(controls);

    return {
      controls,
      previousItem,
      nextItem,
      previous,
      next
    };
  }
  createControlButton(action) {
    const button = document.createElement("button");
    button.classList.add(this.getClass("control-button"));
    button.classList.add(this.getClass(`control-button--${ action }`));
    button.classList.add(...this.options.buttonClasses);
    button.setAttribute("type", "button");
    button.innerHTML = this.getControlContent(action);
    return button;
  }
  getControlContent(action) {
    const classes = this.options[action === "next" ? "iconClassNext" : "iconClassPrevious"];
    return `
      <span class="hidden-visually">${ action }</span>
      <span class="${ classes }" aria-hidden="true"></span>
    `;
  }
  onScroll(event) {
    if (!this.hasOverflow) {
      this.setControlState("previous", false);
      this.setControlState("next", false);
      return;
    }
    this.onScrollHorizontal();
  }
  onScrollHorizontal() {
    const { nextEnabled, previousEnabled } = this;
    const { track } = this.elements;
    const { offsetStart, offsetEnd } = this.options;
    const { scrollWidth, clientWidth, scrollLeft } = track;
    const atStart = scrollLeft <= offsetStart;
    const atEnd = scrollWidth - scrollLeft - offsetEnd <= clientWidth;
    if (atStart && previousEnabled) {
      this.setControlState("previous", false);
    } else if (!atStart && !previousEnabled) {
      this.setControlState("previous", true);
    }
    if (atEnd && nextEnabled) {
      this.setControlState("next", false);
    } else if (!atEnd && !nextEnabled) {
      this.setControlState("next", true);
    }
  }
  setControlState(dir, enabled) {
    const isNext = dir === "next";
    const { next, nextItem, previous, previousItem } = this.elements;
    const item = isNext ? nextItem : previousItem; 
    const button = isNext ? next : previous;
    const classlistMethod = enabled ? 'remove' : 'add';
    
    item.classList[classlistMethod](this.getClass("controls-item--disabled"));
    button.classList[enabled ? 'remove' : 'add'](this.getClass("control--disabled"));
    if (enabled) {
      button.removeAttribute("disabled");
    } else {
      button.setAttribute("disabled", "");
    }
    this[isNext ? 'nextEnabled' : 'previousEnabled'] = enabled;
  }
  resolveAmount(dir) {
    const isNext = dir === "next";
    const { amount } = this.options;
    const { scrollLeft, offsetWidth } = this.elements.track;
    if (amount === "auto") {
      return isNext ? scrollLeft + offsetWidth : scrollLeft - offsetWidth;
    } else if (typeof amount === "function") {
      return amount(this, dir);
    } else if (typeof amount === "number") {
      return isNext ? scrollLeft + amount : scrollLeft - amount;
    }
    this.logger.error("Unable to resolve amount for scroll");
    return 500;
  }
  next() {
    this.elements.track.scrollTo({
      top: 0,
      left: this.resolveAmount("next"),
      behavior: "smooth"
    });
  }
  previous() {
    this.elements.track.scrollTo({
      top: 0,
      left: this.resolveAmount("previous"),
      behavior: "smooth"
    });
  }
  getClass(child) {
    const { namespace } = this.options;
    return `${ namespace }__${ child }`;
  }
  destroy() {
    if (this.destroyed) return;
    if (this.elements?.controls?.parentNode) {
      this.elements.controls.parentNode.removeChild(this.elements.controls);
    }
    super.destroy();
  }
}