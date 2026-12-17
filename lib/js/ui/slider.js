/**
 * @module slider
 * @since 0.0.1
 * @updated 0.8.0 - Migrated to ComponentInstance with destroy() cleanup
 * @description Accessible single-slide carousel component (`data-ulu-slider`) supporting touch swipe gestures, fade/slide transitions, previous/next controls, and dot pagination.
 */
// =============================================================================
// Slider
// =============================================================================

// Version:                   1.0.11

// Changes:   
//                            1.0.11 | Updates for ComponentInitializer
//                            1.0.10 | Fix bug when two and going in reverse
//                            1.0.9 | Fix bug when there are only 2 slides (not sliding correctly [reverse because of switchSlide])
//                                    this is addressed now and should slide infinity between two slides
//                            1.0.8 | Change API, to elements object (from individual arguments),
//                                    Add the ability to specify the element to append controls within
//                            1.0.6 | Add transition class for changes during transition, 
//                                    add will-change to the transition
//                            1.0.5 | Fix transition event difference on windows, convert all 
//                                    async stuff to promises and simplify
//                            1.0.4 | Remove live region announcement (only used if auto rotate)

// Todo:                      - Create destroy method to cleanup listeners

// Reference:                 https://www.w3.org/WAI/tutorials/carousels/working-example/
//                            https://www.w3.org/TR/wai-aria-practices/examples/carousel/carousel-1.html#
//                            https://www.w3.org/TR/wai-aria-practices-1.1/examples/carousel/carousel-1.html
//                            https://www.accessibilityoz.com/
//                            https://www.sitepoint.com/unbearable-accessible-slideshow/
//                            https://dev.opera.com/articles/css-will-change-property/
//                              * Will Change use

import { ComponentInitializer, ComponentInstance } from "../core/component.js";
import { wrapSettingString } from "../core/settings.js";
import { ensureId } from "../utils/id.js";
import { hasRequiredProps } from "@ulu/utils/object.js";
import { trimWhitespace } from "@ulu/utils/string.js";
import { debounce } from "@ulu/utils/performance.js";
import setupSwipeListener from "swipe-listener";

/**
 * Slider Component Initializer
 */
export const initializer = new ComponentInitializer({ 
  type: "slider", 
  baseAttribute: "data-ulu-slider"
});

const attrSelectorTrack = initializer.attributeSelector("track");
const attrSelectorTrackContainer = initializer.attributeSelector("track-container");
const attrSelectorControlContext = initializer.attributeSelector("control-context");
const attrSelectorSlide = initializer.attributeSelector("slide");

const eventOnce = { once: true };
const cssDuration = d => `${ d }ms`;

const requiredElements = [
  "container", 
  "trackContainer", 
  "track", 
  "slides"
];
const hasRequiredElements = hasRequiredProps(requiredElements);

/**
 * Initialize all sliders based on data attribute selectors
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
 * Setup single slider instance from querying via data attribute selectors
 * @param {Node} container The slide container to query children from
 * @param {Object} options Options for slider class
 * @returns {Slider|null}
 */
export function setupSlider(container, options) {
  const config = Object.assign({}, options);
  const elements = {
    container,
    track: container.querySelector(attrSelectorTrack),
    trackContainer: container.querySelector(attrSelectorTrackContainer),
    controlContext: container.querySelector(attrSelectorControlContext),
    slides: container.querySelectorAll(attrSelectorSlide)
  };

  // This was added because there was an issue on the new windows, need to test this
  // config.transitionFade = true;
  if (elements.slides.length) {
    return new Slider(elements, config);
  }
  return null;
}

/**
 * Class that controls slider
 */
export class Slider extends ComponentInstance {
  static instances = [];
  static globalsInitialized = false;
  static reduceMotion = false;

  static _initializeGlobals() {
    if (Slider.globalsInitialized) {
      return;
    }
    // Load event to avoid triggering before page is ready
    addEventListener("load", () => {
      addEventListener("resize", debounce(() => {
        Slider.instances.forEach(i => i.handleResize());
      }, 250));
    });
    Slider.reduceMotion = matchMedia("(prefers-reduced-motion: reduce)").matches;
    Slider.globalsInitialized = true;
  }
  /**
   * Default options for slider
   */
  static defaults = {
    classAccessiblyHidden: "hidden-visually",
    namespace: "Slider",
    events: {},
    transition: true,
    transitionFade: false,
    transitionDuration: 700,
    transitionDurationExit: 400,
    transitionTimingFunction: "ease-in-out",
    buttonClasses: ["button", "button--icon"],
    iconClassPrevious: wrapSettingString("iconClassPrevious"),
    iconClassNext: wrapSettingString("iconClassNext"),
    swipeEnabled: true,
    swipeOptions: {
      preventScroll: true
    }
  }
  constructor(elements, config) {
    super({
      type: "slider",
      name: "Slider",
      element: elements?.container || null,
      options: config
    });
    Slider._initializeGlobals();
    this.slide = null;
    this.index = null;
    this.swipeInstance = null;
    this.swipeListener = null;
    this.swipeImageListener = null;
    this.transitioning = false;
    
    if (!elements || !hasRequiredElements(elements)) {
      this.logger.error("Missing a required Element");
      this.destroy();
      return;
    }
    if (!elements.slides.length) {
      this.logger.error("Missing slides");
      this.destroy();
      return;
    }

    ensureId(elements.track);
    this.trackId = elements.track.id;
    
    this.slides = [ ...elements.slides ].map((element, index) => {
      ensureId(element);
      return {
        element,
        index,
        id: element.id,
        number: index + 1
      };
    });

    // Create the controls and nav (note that controls need the track element [id])
    this.elements = {
      ...elements,
      ...this.createControls(elements.controlContext || elements.container),
      ...this.createNav(elements.navContext || elements.container)
    };
    // Choose the appropriate transition method
    this.transition = this.options.transition ? this.options.transitionFade || Slider.reduceMotion ? 
                      this.fadeTransition : this.slideTransition : this.noTransition;
    this.setup();
    this.goto(0, null, "init");
    this.logger.info("Slider Instance Created", this);
    Slider.instances.push(this);
  }
  /**
   * Sliding mechanism needs translate updated on resize
   */
  handleResize() {
    const { slide, transition, slideTransition} = this;
    if (transition === slideTransition && slide) {
      this.translateTo(slide.element.offsetLeft, 0);
    }
  }
  /**
   * Goto to the previous slide
   */     
  previous(event) {
    const { index: lastIndex, slides } = this;
    const last = slides.length - 1;
    const prev = lastIndex - 1;
    const index = prev < 0 ? last : prev;
    this.emit("previous", [event, index]);
    this.goto(index, event, "previous");
  }
  /**
   * Goto to the next slide
   */   
  next(event) {
    const { index: lastIndex, slides } = this;
    const next = lastIndex + 1;
    const index = next > slides.length - 1 ? 0 : next;
    this.emit("next", [event, index]);
    this.goto(index, event, "next");
  }
  /**
   *  Makes sure that no matter what the callback is called if transition event
   * doesn't start or fails to finish/cancel
   * @param {number} element
   * @param {number} duration Duration to wait for complete 
   * @param {Function} beginTransition Css changes to begin/start transition 
   */
  ensureTransitionEnds(element, duration, beginTransition) {
    return new Promise(resolve => {
      const tid = {};
      // If the transition has started remove the fallback for start
      // and set one for the end
      const onStart = () => {
        clearTimeout(tid.start);
        tid.end = setTimeout(onComplete, duration + 500);
      };
      // The transition has completed, cleanup and resolve
      const onComplete = () => {
        clearTimeout(tid.start);
        clearTimeout(tid.end);
        element.removeEventListener("transitionrun", onStart, eventOnce);
        element.removeEventListener("transitionend", onComplete, eventOnce);
        element.removeEventListener("transitioncancel", onComplete, eventOnce);
        resolve();
      };
      // Wait for animation to start, also set a timer to ensure that
      // if this event never fires for any reason, the promise will resolve
      element.addEventListener("transitionrun", onStart, eventOnce);
      // If it has started it will be waiting for the end
      // If it never ends for any reason, the promise will resolve
      element.addEventListener("transitionend", onComplete, eventOnce);
      element.addEventListener("transitioncancel", onComplete, eventOnce);
      tid.start = setTimeout(onComplete, duration + 500);
      // Apply users css changes
      element.style.transitionDuration = cssDuration(duration);
      beginTransition();
      // Bypass events if no duration or 0
      if (!duration) {
        onComplete();
      }
    });
  }
  /**
   * Translate the track to X
   */    
  translateTo(x, duration) {
    const { track } = this.elements;
    const set = () => track.style.transform = `translateX(-${ x }px)`;
    // tell browser we're about to animate
    track.style.willChange =  "transform";
    return this.ensureTransitionEnds(track, duration, set).then(() => {
      // Remove to avoid any issues with optimization
      track.style.willChange =  "auto";
    });
  }
  /**
   * Show's a specific slide and hides others, except when passing true to show all
   * then all slides will visible
   */
  setVisibility(activeSlide, showAll) {
    if (!showAll) {
      activeSlide.element.style.visibility = "visible";
    }
    this.slides.forEach(slide => {
      if (slide !== activeSlide) {
        slide.element.style.visibility = showAll ? "visible" : "hidden";
      }
    });
  }
  /**
   * Perform a fade on a single slide
   */
  fadeSlide(slide, visible) {
    const { options } = this;
    const { element } = slide;
    const duration = visible ? options.transitionDuration : options.transitionDurationExit;
    return this.ensureTransitionEnds(element, duration, () => {
      element.style.opacity = visible ? "1" : "0";
    });
  }
  /**
   * Handler for the entire slide transition
   */
  async slideTransition({ slide, index, old, oldIndex, triggerType }) {
    const count = this.slides.length;
    const reverse = triggerType === "previous";
    const lastIndex = count - 1;
    const lastToFirst = index === 0 && oldIndex === lastIndex;
    const firstToLast = index === lastIndex && oldIndex === 0;
    let switchSlide;
    let duration = this.options.transitionDuration;
    
    // Set duration based on how many slides to traverse
    // First to last or the opposite are single slide animations
    if (oldIndex && !lastToFirst && !firstToLast) {
      duration = duration * Math.abs(oldIndex - index);
    }
    // If first to last or last to first we switch the order of the slides so that
    // They are right next to each other at the front of the list
    // Then perform the animation, Then put them back in their natural place without transitioning
    // so it doesn't move for the user. Note count affects this differently
    
    if (count < 3) { 
      if (lastToFirst && !reverse) {
        switchSlide = old;
      } else if (firstToLast) {
        switchSlide = reverse ? slide : old;
      }
    } else {
      if (lastToFirst) {
        switchSlide = old;
      } else if (firstToLast) {
        switchSlide = slide;
      }
    }

    // Set all slides to visible during the animation 
    this.setVisibility(null, true);

    // Put the last item at the front of the list and reset the
    // tracks (or the opposite for first to last)
    if (switchSlide) {
      switchSlide.element.style.order = "-1";
      await this.translateTo(lastToFirst ? 0 : old.element.offsetLeft, 0);
    }
    // Perform the main sliding animation
    await this.translateTo(slide.element.offsetLeft, duration);
    // Set the order back to normal in the end
    // Don't transition so the slider seems like it doesn't jump/move
    if (switchSlide) {
      switchSlide.element.style.order = "0";
      await this.translateTo(slide.element.offsetLeft, 0);
    }

    this.setVisibility(slide, false);
  }
  /**
   * Handler for the entire fade transition
   */  
  async fadeTransition({ slide, old }) {
    this.setVisibility(null, true);
    // Uses order trick to move the current slide
    if (old) {
      await this.fadeSlide(old, false);
      old.element.style.order = "0";
    } 
    slide.element.style.order = "-1";
    await this.fadeSlide(slide, true); 
    this.setVisibility(slide, false);
  }
  /**
   * Handler for the entire NO transition
   */
  noTransition({ slide, old }) {
    this.setVisibility(slide, false);
    if (old) {
      old.element.style.order = "0";
    }
    slide.element.style.order = "-1";
    return Promise.resolve();
  }
  goto(index, event, triggerType) {
    const { 
      slide: old, 
      index: 
      oldIndex, 
      slides, 
      elements
    } = this;
    const isInit = triggerType === "init";
    const slide = slides[index];
    const activeClass = this.getClass("nav-button--active");
    const transitionClass = this.getClass("transition", true);
    const to = { slide, index, old, oldIndex, triggerType };

    if (index === oldIndex) {
      this.logger.warn("Cancel goto(), same slide index as current slide");
      return;
    }
    if (this.transitioning) {
      this.logger.warn("Could not goto slide, still performing transition");
      return;
    }

    // Make all slide interactive elements inert
    this.elements.track.inert = true;
    this.transitioning = true;

    // Set classes first just feels better
    if (old) old.navButton.classList.remove(activeClass);
    slide.navButton.classList.add(activeClass);
    elements.container.classList.add(transitionClass);
    // Perform transition and then set state
    this.transition(to).then(() => {
      this.index = index;
      this.slide = slide;
      this.transitioning = false;
      this.elements.track.inert = false;
      elements.container.classList.remove(transitionClass);
      if (!isInit) {
        slide.element.focus();
        this.emit("goto", [event, index, slide]);
      }
    });
  }
  setup() {
    const { container, track, trackContainer } = this.elements;
    const trackCss = trimWhitespace(this.trackCss());
    const trackContainerStyles = trimWhitespace(this.trackContainerStyles());
    const slideCss = trimWhitespace(this.slideCss());

    track.setAttribute("style", trackCss);
    trackContainer.setAttribute("style", trackContainerStyles);
    
    // Polite by default unless we add autoplay logic later
    track.setAttribute("aria-live", "polite");

    this.slides.forEach(slide => {
      slide.element.setAttribute("style", slideCss);
      slide.element.setAttribute("tabindex", "-1");
      slide.element.setAttribute("role", "group");
      slide.element.setAttribute("aria-roledescription", "slide");
      slide.element.setAttribute("aria-label", `Slide ${ slide.number } of ${ this.slides.length }`);
    });
    
    container.classList.add(this.getClass());

    if (this.options.swipeEnabled) {
      this.setupSwipe();
    }
  }
  setupSwipe() {
    const images = this.elements.track.querySelectorAll("img");
    
    // Cache for future destroy
    // this.swipeInstance = setupSwipeListener(track, {
    //   preventScroll: true
    // });
    this.swipeListener = (event) => {
      this.onSwipe(event);
    }
    this.swipeImageListener = (event) => {
      event.preventDefault(); // Allow swiping on images
    };
    this.slides.forEach(slide => {
      const { element } = slide;
      slide.swipeInstance = setupSwipeListener(element, this.options.swipeOptions);
      this.on(element, "swipe", this.swipeListener);
    });
    
    images.forEach(image => {
      this.on(image, "dragstart", this.swipeImageListener);
    });
  }
  onSwipe(event) {
    const { directions } = event.detail;
    const method = directions.left ? "next" : directions.right ? "previous" : null;
    if (method) {
      this[method](event);
    }
  }
  trackContainerStyles() {
    // Crop translated track
    return `
      overflow: hidden;
    `;
  }
  transitionCss(property) {
    const { transitionTimingFunction, transitionDuration } = this.options;
    return `
      transition-property: ${ property };
      transition-duration: ${ cssDuration(transitionDuration) };
      transition-timing-function: ${ transitionTimingFunction };
    `;
  }
  trackCss() {
    // Add in sliding transition properties when not fade
    return `
      display: flex;
      position: relative;
      list-style: none;
      ${ this.transition === this.slideTransition ? this.transitionCss("transform") : "" }
    `;
  }
  slideCss() {
    const fadingTransition = this.transition === this.fadeTransition;
    // Add in fading transition properties when not slide (which is on the track)
    return `
      width: 100%;
      flex: 0 0 100%;
      ${ fadingTransition ? this.transitionCss("opacity") : "" }
      opacity: ${ fadingTransition ? "0" : "1" }
    `;
  }
  getClass(child, modifier) {
    const { namespace } = this.options;
    if (modifier) {
      return `${ namespace }--${ child }`;
    } else if (child) {
      return `${ namespace }__${ child }`;
    } else {
      return namespace;
    }
  }
  createControlButton(action) {
    const button = document.createElement("button");
    button.classList.add(this.getClass("control-button"));
    button.classList.add(this.getClass(`control-button--${ action }`));
    
    button.classList.add(...this.options.buttonClasses);
    button.setAttribute("data-slider-control", action);
    button.setAttribute("type", "button");
    button.setAttribute("aria-controls", this.trackId);
    button.innerHTML = this.getControlContent(action);
    return button;
  }
  createControls(context) {
    const controls = document.createElement('ul');
    const previousItem = document.createElement("li");
    const nextItem = document.createElement("li");
    const previous = this.createControlButton("previous");
    const next = this.createControlButton("next");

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
  createNav(container) {
    const nav = document.createElement("ul");
    const navButtons = this.slides.map(this.createNavButton.bind(this));
    const navItems = navButtons.map(button => {
      const item = document.createElement("li");
      item.appendChild(button);
      // item.setAttribute('tabindex', "-1"); // WHY?
      nav.appendChild(item);
      return item;
    });

    nav.classList.add(this.getClass("nav"));
    container.appendChild(nav);

    return {
      nav,
      navButtons,
      navItems
    };
  }
  createNavButton(slide, index) {
    const button = document.createElement("button");
    button.classList.add(this.getClass("nav-button"));
    button.setAttribute("type", "button");
    button.setAttribute("aria-controls", slide.id);
    button.innerHTML = this.getNavContent(slide);
    slide.navButton = button; // Add reference to slide object
    this.on(button, "click", this.goto.bind(this, index));
    return button;
  }
  getControlContent(action) {
    const classes = this.options[action === "next" ? "iconClassNext" : "iconClassPrevious"];
    return `
      <span class="${ this.options.classAccessiblyHidden }">${ action }</span>
      <span class="${ this.getClass("control-icon") } ${ classes }" aria-hidden="true"></span>
    `;
  }
  getNavContent(slide) {
    return `<span class="${ this.options.classAccessiblyHidden }">Item ${ slide.number }</span>`;
  }
  emit(name, args) {
    if (this.options.events[name]) {
      this.options.events[name].apply(this, args);
    }
  }
  destroy() {
    if (this.destroyed) return;
    const idx = Slider.instances.indexOf(this);
    if (idx > -1) {
      Slider.instances.splice(idx, 1);
    }
    if (this.slides) {
      this.slides.forEach(slide => {
        if (slide.swipeInstance && typeof slide.swipeInstance.off === "function") {
          slide.swipeInstance.off();
        }
      });
    }
    if (this.elements?.controls?.parentNode) {
      this.elements.controls.parentNode.removeChild(this.elements.controls);
    }
    if (this.elements?.nav?.parentNode) {
      this.elements.nav.parentNode.removeChild(this.elements.nav);
    }
    super.destroy();
  }
}