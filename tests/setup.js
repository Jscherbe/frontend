import { afterEach } from "vitest";

// Stub IntersectionObserver for happy-dom
if (typeof globalThis.IntersectionObserver === "undefined") {
  globalThis.IntersectionObserver = class IntersectionObserverMock {
    constructor(callback) {
      this.callback = callback;
    }
    observe() {}
    unobserve() {}
    disconnect() {}
  };
}

// Stub ResizeObserver for happy-dom
if (typeof globalThis.ResizeObserver === "undefined") {
  globalThis.ResizeObserver = class ResizeObserverMock {
    constructor(callback) {
      this.callback = callback;
    }
    observe() {}
    unobserve() {}
    disconnect() {}
  };
}

// Stub matchMedia for happy-dom
if (typeof window !== "undefined" && !window.matchMedia) {
  window.matchMedia = function matchMediaMock(query) {
    return {
      matches: false,
      media: query,
      onchange: null,
      addListener: () => {},
      removeListener: () => {},
      addEventListener: () => {},
      removeEventListener: () => {},
      dispatchEvent: () => false,
    };
  };
}

// Stub scroll methods on Element and Window
if (typeof Element !== "undefined") {
  if (!Element.prototype.scrollIntoView) {
    Element.prototype.scrollIntoView = () => {};
  }
  if (!Element.prototype.scrollTo) {
    Element.prototype.scrollTo = () => {};
  }
}

if (typeof window !== "undefined" && !window.scrollTo) {
  window.scrollTo = () => {};
}

// Polyfill :scope for happy-dom querySelector/querySelectorAll
if (typeof Element !== "undefined") {
  const origQuerySelectorAll = Element.prototype.querySelectorAll;
  Element.prototype.querySelectorAll = function(selector) {
    if (typeof selector === "string" && selector.includes(":scope")) {
      const fixed = selector.replace(/:scope\s*>\s*/g, "> ");
      return origQuerySelectorAll.call(this, fixed);
    }
    return origQuerySelectorAll.call(this, selector);
  };

  const origQuerySelector = Element.prototype.querySelector;
  Element.prototype.querySelector = function(selector) {
    if (typeof selector === "string" && selector.includes(":scope")) {
      const fixed = selector.replace(/:scope\s*>\s*/g, "> ");
      return origQuerySelector.call(this, fixed);
    }
    return origQuerySelector.call(this, selector);
  };
}

// Clean DOM between tests
afterEach(() => {
  if (typeof document !== "undefined") {
    document.body.innerHTML = "";
    document.head.innerHTML = "";
  }
});

