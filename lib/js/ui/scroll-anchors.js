/**
 * @module scroll-anchors
 * @description Manages active states across multiple section anchors and remote indicators using a coordinated IntersectionObserver.
 */

import { ComponentInitializer } from "../core/component.js";
import { createUluEvent } from "../core/events.js";
import { getScrollParent, getElement } from "@ulu/utils/browser/dom.js";
import { debounce } from "@ulu/utils/performance.js";

/**
 * ScrollAnchors Component Initializer
 */
export const initializer = new ComponentInitializer({
  type: "scroll-anchors",
  baseAttribute: "data-ulu-scroll-anchors"
});

const attrTarget = initializer.getAttribute("target");
const attrRemote = initializer.getAttribute("remote");
const attrState = initializer.getAttribute("state");

const attrSelectorTarget = initializer.attributeSelector("target");
const attrSelectorRemote = initializer.attributeSelector("remote");

/**
 * Default options for ScrollAnchors
 */
export const defaults = {
  /**
   * Root element for the IntersectionObserver (defaults to window/viewport)
   * @type {HTMLElement|null}
   */
  root: null,
  /**
   * Selector to find the root element
   * @type {String|null}
   */
  rootSelector: null,
  /**
   * Container element or selector to search for target elements within
   * @type {HTMLElement|String|null}
   */
  targetContainer: null,
  /**
   * Selector used to find target elements within container or document.
   * Defaults to '[data-ulu-scroll-anchors-target]'
   * @type {String|null}
   */
  targetSelector: null,
  /**
   * Direct array or NodeList of elements to observe as targets
   * @type {Array.<HTMLElement>|NodeList|null}
   */
  targets: null,
  /**
   * Direct section/target definitions: [{ element, id, title, ... }]
   * @type {Array.<Object>|null}
   */
  sections: null,
  /**
   * Container element or selector to search for remote elements within (defaults to this.element or document)
   * @type {HTMLElement|String|null}
   */
  remoteContainer: null,
  /**
   * Selector for remote indicator elements. Defaults to '[data-ulu-scroll-anchors-remote], a[href*="#"]'
   * @type {String|null}
   */
  remoteSelector: null,
  /**
   * Direct array or NodeList of elements to sync as remotes
   * @type {Array.<HTMLElement>|NodeList|null}
   */
  remotes: null,
  /**
   * Sync active state on remote elements
   * @type {Boolean}
   */
  syncRemotes: true,
  /**
   * Custom IntersectionObserver options to completely override defaults
   * @type {Object|null}
   */
  observerOptions: null,
  /**
   * Creates a narrow observation line to trigger active states.
   * - Number: percentage down from top of viewport (e.g. 20 for 20%)
   * - Boolean: true defaults to 20%
   * - false: uses default reading zone margins ("-25% 0px -55% 0px")
   * @type {Number|Boolean}
   */
  snapOffset: 20,
  /**
   * Log debug info to console
   * @type {Boolean}
   */
  debug: false,
  /**
   * Make the first item active by default when scrolled above it
   * @type {Boolean}
   */
  firstItemActive: false,
  /**
   * If true, the last section deactivates when scrolling past its bounding box
   * @type {Boolean}
   */
  deactivateLastItem: false,
  /**
   * Class name added to active elements (remotes and/or targets)
   * @type {String}
   */
  activeClass: "is-active",
  /**
   * Set state attribute on active elements (remotes and/or targets)
   * @type {Boolean}
   */
  setStateAttribute: true,
  /**
   * Attribute name used for state
   * @type {String}
   */
  stateAttribute: attrState,
  /**
   * Set active class on target heading/section elements
   * @type {Boolean}
   */
  setTargetClass: false,
  /**
   * Set state attribute on target heading/section elements
   * @type {Boolean}
   */
  setTargetState: false,
  /**
   * Set aria-current on active remote elements (e.g. "true", "location", or "step")
   * @type {Boolean|String}
   */
  setAriaCurrent: false,
  /**
   * Callback fired when active section changes
   * @type {Function|null}
   */
  onChange: null
};

/**
 * Coordinated multi-anchor scroll tracking class
 */
export class ScrollAnchors {
  static defaults = defaults;

  /**
   * Setup a new ScrollAnchors coordinator
   * @param {HTMLElement|Object} elementOrOptions Element containing targets/remotes, or options object
   * @param {Object} [config] Configuration options when element is passed as first argument
   */
  constructor(elementOrOptions, config = {}) {
    let element = null;
    let userOptions = {};

    if (elementOrOptions instanceof HTMLElement) {
      element = elementOrOptions;
      userOptions = config;
    } else if (elementOrOptions && typeof elementOrOptions === "object") {
      userOptions = elementOrOptions;
    }

    this.element = element;
    this.options = Object.assign({}, ScrollAnchors.defaults, userOptions);
    this.observer = null;
    this.lastScrollY = 0;
    this.lastScrollDirection = "down";
    this.scrollRoot = null;
    this.isObserverRefresh = true;
    this.sections = [];

    this.setupSections();

    if (!this.sections.length && this.options.debug) {
      initializer.log("ScrollAnchors: No target section elements found to observe");
    }

    this.createObserver();
    this.observeItems();
    this.setupScrollListener();
    this.setupRemoteListeners();

    if (this.options.debug) {
      initializer.log("Initialized ScrollAnchors", this);
    }
  }

  /**
   * Resolves raw elements or sections into internal section objects
   */
  setupSections() {
    let rawElements = [];

    if (this.options.sections && Array.isArray(this.options.sections)) {
      this.sections = this.options.sections.map((section, index) => ({
        id: section.id || section.element?.id || `section-${ index }`,
        title: section.title || section.element?.textContent?.trim() || "",
        element: section.element,
        active: Boolean(section.active),
        activeFrom: null,
        inactiveFrom: null,
        ...section
      }));
      return;
    }

    const explicitTargets = this.options.targets;
    if (explicitTargets) {
      rawElements = Array.from(explicitTargets);
    } else {
      const targetScope = (this.options.targetContainer && getElement(this.options.targetContainer)) || this.element || document;
      const scope = targetScope;

      // Use targetSelector if specified, otherwise search for [data-ulu-scroll-anchors-target]
      const selector = this.options.targetSelector || attrSelectorTarget;
      rawElements = Array.from(scope.querySelectorAll(selector));

      // If nothing found within targetScope and targetScope was this.element, try document-wide
      if (!rawElements.length && targetScope && targetScope !== document) {
        rawElements = Array.from(document.querySelectorAll(selector));
      }
    }

    this.sections = rawElements.filter(Boolean).map((el, index) => {
      const explicitId = el.getAttribute(attrTarget) || el.id;
      const id = explicitId || `section-${ index }`;
      if (!el.id && explicitId) {
        el.id = explicitId;
      }
      return {
        id,
        title: el.textContent ? el.textContent.trim() : "",
        element: el,
        active: false,
        activeFrom: null,
        inactiveFrom: null
      };
    });
  }

  /**
   * Queries and returns all matching remote elements
   * @returns {Array.<HTMLElement>}
   */
  getRemotes() {
    if (this.options.remotes) {
      return Array.from(this.options.remotes);
    }

    const remoteScope = (this.options.remoteContainer && getElement(this.options.remoteContainer)) || this.element || document;

    if (!remoteScope) return [];

    // Default selector matches [data-ulu-scroll-anchors-remote] or any in-page anchor links a[href*="#"]
    const selector = this.options.remoteSelector || `${ attrSelectorRemote }, a[href*="#"]`;
    return Array.from(remoteScope.querySelectorAll(selector));
  }

  /**
   * Resolves the target section ID associated with a remote element
   * @param {HTMLElement} remote
   * @returns {String|null}
   */
  getRemoteTargetId(remote) {
    // 1. Explicit data-ulu-scroll-anchors-remote="section-id"
    const remoteAttr = remote.getAttribute(attrRemote);
    if (remoteAttr && remoteAttr !== "true" && remoteAttr !== "") {
      return remoteAttr;
    }

    // 2. aria-controls="section-id"
    if (remote.hasAttribute("aria-controls")) {
      return remote.getAttribute("aria-controls");
    }

    // 3. Anchor href="#section-id"
    const href = remote.getAttribute("href");
    if (href && href.includes("#")) {
      return href.split("#")[1];
    }

    return null;
  }

  /**
   * Helper to quickly get the index of a section by its DOM element
   * @param {HTMLElement} el
   * @returns {Number}
   */
  getSectionIndex(el) {
    return this.sections.findIndex(({ element }) => el === element);
  }

  /**
   * Standardizes state assignments (active, forward/reverse animations) for a specific section
   * @param {Object} section
   * @param {Boolean} isActive
   * @param {String} [scrollDirection="down"]
   */
  setSectionState(section, isActive, scrollDirection = "down") {
    if (!section) return;
    const direction = scrollDirection === "down" ? "forward" : "reverse";
    if (isActive) {
      section.active = true;
      section.inactiveFrom = null;
      section.activeFrom = direction;
    } else {
      if (section.active) {
        section.inactiveFrom = direction;
        section.activeFrom = null;
      }
      section.active = false;
    }
  }

  /**
   * Loops through all sections and forces them to inactive, optionally skipping one target
   * @param {Object|null} [except=null]
   * @param {String} [scrollDirection="down"]
   */
  removeActive(except = null, scrollDirection = "down") {
    this.sections.forEach(s => {
      if (s !== except) {
        this.setSectionState(s, false, scrollDirection);
      }
    });
  }

  /**
   * Safe wrapper to clear other sections, make a new target active, and emit the change event
   * @param {Object} section
   * @param {String} [scrollDirection="down"]
   */
  setSectionActive(section, scrollDirection = "down") {
    if (section && !section.active) {
      if (this.options.debug) {
        console.log("ScrollAnchors: Activate", section.title || section.id);
      }
      this.removeActive(section, scrollDirection);
      this.setSectionState(section, true, scrollDirection);
      this.updateTargetStates(section, scrollDirection);
      this.updateSyncedRemotes(section);
      this.emitChange({ section, sections: this.sections, active: true, scrollDirection });
    }
  }

  /**
   * Clears the currently active item and emits a deactivation event (used at top/bottom scroll edges)
   * @param {String} [scrollDirection="down"]
   * @param {String} [debugMsg=""]
   */
  deactivateAll(scrollDirection = "down", debugMsg = "") {
    const activeSection = this.sections.find(s => s.active);
    if (activeSection) {
      if (this.options.debug && debugMsg) {
        console.log(`ScrollAnchors: ${ debugMsg }`, activeSection.title || activeSection.id);
      }
      this.removeActive(null, scrollDirection);
      this.updateTargetStates(null, scrollDirection);
      this.updateSyncedRemotes(null);
      this.emitChange({ section: activeSection, sections: this.sections, active: false, scrollDirection });
    }
  }

  /**
   * Emits change callback and dispatches custom DOM event on container element
   * @param {Object} data
   */
  emitChange(data) {
    if (typeof this.options.onChange === "function") {
      this.options.onChange(data);
    }
    if (this.element) {
      this.element.dispatchEvent(createUluEvent("scroll-anchors:change", data));
    }
  }

  /**
   * Resolves the scrolling container element based on options, DOM hierarchy, or defaults to window
   * @returns {HTMLElement|Window}
   */
  getScrollRoot() {
    let root = null;
    if (this.options.observerOptions && this.options.observerOptions.root !== undefined) {
      root = this.options.observerOptions.root;
    } else if (this.options.root || this.options.rootSelector) {
      root = getElement(this.options.root || this.options.rootSelector);
    } else if (this.element) {
      root = getScrollParent(this.element);
      if (root === document.scrollingElement || root === document.body || root === document.documentElement) {
        root = null;
      }
    }
    return root || window;
  }

  /**
   * Sets up scroll listener to refresh observer when scrolling stops
   */
  setupScrollListener() {
    this.removeScrollListener();
    this.scrollRoot = this.getScrollRoot();
    this.refreshObserver = debounce(() => {
      if (this.options.debug) {
        console.log("ScrollAnchors: New Observer (debounced/check)");
      }
      if (this.observer) {
        this.observer.disconnect();
        this.observer = null;
      }
      this.createObserver();
      this.observeItems();
    }, 100);

    if (this.scrollRoot) {
      this.scrollRoot.addEventListener("scroll", this.refreshObserver, { passive: true });
    }
  }

  /**
   * Removes scroll listener
   */
  removeScrollListener() {
    if (this.scrollRoot && this.refreshObserver) {
      this.scrollRoot.removeEventListener("scroll", this.refreshObserver);
      this.scrollRoot = null;
    }
  }

  /**
   * Creates the IntersectionObserver and handles state changes
   */
  createObserver() {
    this.isObserverRefresh = true;

    const onObserve = (entries) => {
      const root = this.observer?.root;
      const currentScrollY = root ? root.scrollTop : (document.documentElement.scrollTop || window.scrollY);

      let scrollDirection = this.lastScrollDirection;
      if (currentScrollY > this.lastScrollY) {
        scrollDirection = "down";
      } else if (currentScrollY < this.lastScrollY) {
        scrollDirection = "up";
      }

      if (this.options.debug) {
        console.groupCollapsed(`ScrollAnchors: ${ this.lastScrollY } -> ${ currentScrollY } (${ scrollDirection })`);
        console.table(entries.map(e => ({
          el: e.target.id || e.target.tagName,
          int: e.isIntersecting,
          ratio: e.intersectionRatio.toFixed(2)
        })));
      }

      this.lastScrollY = currentScrollY;
      this.lastScrollDirection = scrollDirection;

      const intersectingEntries = entries.filter(entry => entry.isIntersecting);

      // Strategy 1: Standard intersection detection
      if (intersectingEntries.length > 0) {
        intersectingEntries.sort((a, b) => this.getSectionIndex(a.target) - this.getSectionIndex(b.target));

        const targetEntry = scrollDirection === "down"
          ? intersectingEntries[intersectingEntries.length - 1]
          : intersectingEntries[0];

        if (this.options.debug) {
          console.log("ScrollAnchors Target:", targetEntry.target.id || targetEntry.target.tagName);
        }

        const sectionToActivate = this.sections[this.getSectionIndex(targetEntry.target)];
        this.setSectionActive(sectionToActivate, scrollDirection);
      } else {
        // Strategy 2: Absolute positioning fallback (fired automatically on fresh observer load)
        if (this.isObserverRefresh) {
          if (this.options.debug) {
            console.log("ScrollAnchors Fallback: bounds");
          }

          let highestAboveIndex = -1;
          entries.forEach(entry => {
            const rootTop = entry.rootBounds ? entry.rootBounds.top : 0;
            if (entry.boundingClientRect.top <= rootTop + 1) {
              const idx = this.getSectionIndex(entry.target);
              if (idx > highestAboveIndex) {
                highestAboveIndex = idx;
              }
            }
          });

          if (highestAboveIndex > -1) {
            const isLast = highestAboveIndex === this.sections.length - 1;
            const targetSection = this.sections[highestAboveIndex];

            if (isLast && this.options.deactivateLastItem) {
              const lastEntry = entries.find(e => e.target === targetSection.element);
              const rootBottom = lastEntry?.rootBounds ? lastEntry.rootBounds.bottom : window.innerHeight;
              if (lastEntry && lastEntry.boundingClientRect.bottom < rootBottom) {
                this.deactivateAll(scrollDirection, "Deactivate (last):");
              } else {
                this.setSectionActive(targetSection, scrollDirection);
              }
            } else {
              this.setSectionActive(targetSection, scrollDirection);
            }
          } else {
            if (this.options.debug) {
              console.log("ScrollAnchors Fallback: top");
            }
            if (!this.options.firstItemActive) {
              this.deactivateAll(scrollDirection, "Deactivate (top):");
            } else {
              const firstSection = this.sections[0];
              if (firstSection) {
                this.setSectionActive(firstSection, scrollDirection);
              }
            }
          }
        } else {
          // Strategy 3: Real-time edge deactivation
          if (this.options.debug) {
            console.log("ScrollAnchors Check edges");
          }
          const activeSection = this.sections.find(s => s.active);
          if (activeSection) {
            const entryForActive = entries.find(e => e.target === activeSection.element);
            if (entryForActive && !entryForActive.isIntersecting) {
              const index = this.getSectionIndex(entryForActive.target);
              const isFirst = index === 0;
              const isLast = index === this.sections.length - 1;
              if ((isFirst && scrollDirection === "up" && !this.options.firstItemActive) ||
                  (isLast && scrollDirection === "down" && this.options.deactivateLastItem)) {
                this.deactivateAll(scrollDirection, "Deactivate (edge):");
              }
            }
          }
        }
      }

      this.isObserverRefresh = false;
      if (this.options.debug) {
        console.groupEnd();
      }
    };

    let defaultOptions = {
      rootMargin: "-25% 0px -55% 0px",
      threshold: 0
    };

    if (this.options.snapOffset !== false && this.options.snapOffset !== undefined) {
      const offset = this.options.snapOffset === true ? 20 : Number(this.options.snapOffset);
      defaultOptions.rootMargin = `-${ offset }% 0px -${ 99 - offset }% 0px`;
    }

    const scrollRoot = this.getScrollRoot();
    const root = scrollRoot === window ? null : scrollRoot;

    const finalObserverOptions = {
      ...defaultOptions,
      ...(this.options.observerOptions || {}),
      root
    };

    this.observer = new IntersectionObserver(onObserve, finalObserverOptions);
  }

  /**
   * Observes all configured section elements
   */
  observeItems() {
    if (!this.observer) return;
    this.observer.disconnect();
    this.sections.forEach(({ element }) => {
      if (element) {
        this.observer.observe(element);
      }
    });
  }

  /**
   * Updates state classes or attributes on target section elements
   * @param {Object|null} activeSection
   * @param {String} scrollDirection
   */
  updateTargetStates(activeSection, scrollDirection) {
    const setTargetClass = this.options.setTargetClass ?? this.options.setTargetClasses;
    const { setTargetState, activeClass, stateAttribute } = this.options;
    if (!setTargetClass && !setTargetState) return;

    this.sections.forEach(section => {
      if (!section.element) return;
      const isActive = section === activeSection;

      if (setTargetClass && activeClass) {
        section.element.classList.toggle(activeClass, isActive);
      }

      if (setTargetState && stateAttribute) {
        if (isActive) {
          const side = scrollDirection === "down" ? "forward" : "reverse";
          section.element.setAttribute(stateAttribute, `enter-${ side }`);
        } else {
          section.element.removeAttribute(stateAttribute);
        }
      }
    });
  }

  /**
   * Synchronizes active state across all matching remote indicator elements
   * @param {Object|null} activeSection
   */
  updateSyncedRemotes(activeSection) {
    if (!this.options.syncRemotes) return;

    const remotes = this.getRemotes();
    if (!remotes.length) return;

    const activeId = activeSection ? activeSection.id : null;
    const activeIndex = activeSection ? this.getSectionIndex(activeSection.element) : -1;
    const { activeClass, setStateAttribute, stateAttribute, setAriaCurrent } = this.options;

    remotes.forEach((remote, index) => {
      const remoteTargetId = this.getRemoteTargetId(remote);
      let isActive = false;

      if (remoteTargetId && activeId) {
        isActive = remoteTargetId === activeId;
      } else if (!remoteTargetId && activeIndex > -1) {
        // Fallback to positional index match if remote has no target identifier
        isActive = index === activeIndex;
      }

      // Update active CSS class
      if (activeClass) {
        remote.classList.toggle(activeClass, isActive);
      }

      // Update state attribute (data-ulu-scroll-anchors-state="active")
      if (setStateAttribute && stateAttribute) {
        if (isActive) {
          remote.setAttribute(stateAttribute, "active");
        } else {
          remote.removeAttribute(stateAttribute);
        }
      }

      // Update ARIA current (opt-in)
      if (setAriaCurrent) {
        if (isActive) {
          const val = typeof setAriaCurrent === "string" ? setAriaCurrent : "true";
          remote.setAttribute("aria-current", val);
        } else {
          remote.removeAttribute("aria-current");
        }
      }
    });
  }

  /**
   * Register a new section target dynamically
   * @param {HTMLElement|Object} item
   */
  addSection(item) {
    const section = item instanceof HTMLElement
      ? {
          id: item.getAttribute(attrTarget) || item.id || `section-${ this.sections.length }`,
          title: item.textContent ? item.textContent.trim() : "",
          element: item,
          active: false,
          activeFrom: null,
          inactiveFrom: null
        }
      : {
          id: item.id || item.element?.getAttribute(attrTarget) || item.element?.id || `section-${ this.sections.length }`,
          title: item.title || item.element?.textContent?.trim() || "",
          element: item.element,
          active: Boolean(item.active),
          activeFrom: null,
          inactiveFrom: null,
          ...item
        };

    this.sections.push(section);
    if (this.observer && section.element) {
      this.observer.observe(section.element);
    }
  }

  /**
   * Unregister a section target dynamically
   * @param {String|HTMLElement} idOrElement
   */
  removeSection(idOrElement) {
    const index = typeof idOrElement === "string"
      ? this.sections.findIndex(s => s.id === idOrElement)
      : this.sections.findIndex(s => s.element === idOrElement);

    if (index > -1) {
      const [removed] = this.sections.splice(index, 1);
      if (this.observer && removed?.element) {
        this.observer.unobserve(removed.element);
      }
    }
  }

  /**
   * Update or replace sections and re-observe
   * @param {Array.<HTMLElement>|Array.<Object>|null} [targetsOrSections=null] Optional new targets or sections
   */
  update(targetsOrSections = null) {
    if (targetsOrSections) {
      if (Array.isArray(targetsOrSections) && targetsOrSections[0] instanceof HTMLElement) {
        this.options.targets = targetsOrSections;
        this.options.sections = null;
      } else if (Array.isArray(targetsOrSections)) {
        this.options.sections = targetsOrSections;
        this.options.targets = null;
      }
    }
    this.setupSections();
    if (this.observer) {
      this.observer.disconnect();
      this.observer = null;
    }
    this.createObserver();
    this.observeItems();
  }

  /**
   * Sets up click listener on remotes to smoothly scroll target into view when inside a scroll container
   */
  setupRemoteListeners() {
    this.removeRemoteListeners();
    this.remoteClickHandler = (event) => {
      const selector = this.options.remoteSelector || `${ attrSelectorRemote }, a[href*="#"]`;
      const remote = event.target.closest(selector);
      if (!remote) return;

      const targetId = this.getRemoteTargetId(remote);
      let section = null;

      if (targetId) {
        section = this.sections.find(s => s.id === targetId);
      } else {
        const remotes = this.getRemotes();
        const index = remotes.indexOf(remote);
        if (index > -1 && this.sections[index]) {
          section = this.sections[index];
        }
      }

      if (section && section.element) {
        const scrollRoot = this.getScrollRoot();
        if (scrollRoot && scrollRoot !== window) {
          event.preventDefault();
          const rootRect = scrollRoot.getBoundingClientRect();
          const targetRect = section.element.getBoundingClientRect();
          const offsetTop = targetRect.top - rootRect.top + scrollRoot.scrollTop;
          scrollRoot.scrollTo({ top: offsetTop, behavior: "smooth" });
        } else if (scrollRoot === window && remote.tagName === "BUTTON") {
          event.preventDefault();
          section.element.scrollIntoView({ behavior: "smooth" });
        }
      }
    };

    const remoteScope = (this.options.remoteContainer && getElement(this.options.remoteContainer)) || this.element || document;

    if (remoteScope) {
      remoteScope.addEventListener("click", this.remoteClickHandler);
      this.remoteScope = remoteScope;
    }
  }

  /**
   * Removes remote click listener
   */
  removeRemoteListeners() {
    if (this.remoteScope && this.remoteClickHandler) {
      this.remoteScope.removeEventListener("click", this.remoteClickHandler);
      this.remoteClickHandler = null;
      this.remoteScope = null;
    }
  }

  /**
   * Destroys the observer and cleans up listeners and active states
   */
  destroy() {
    if (this.observer) {
      this.observer.disconnect();
      this.observer = null;
    }
    this.removeScrollListener();
    this.removeRemoteListeners();
    if (this.refreshObserver?.cancel) {
      this.refreshObserver.cancel();
    }
    this.updateTargetStates(null, this.lastScrollDirection);
    this.updateSyncedRemotes(null);
  }
}

/**
 * Initialize all ScrollAnchors components with data attributes in the document
 */
export function init() {
  initializer.init({
    withData: true,
    coreEvents: ["pageModified"],
    setup({ element, data, initialize }) {
      const instance = new ScrollAnchors(element, data);
      element.__ulu_scroll_anchors = instance;
      initialize();
    }
  });
}
