/**
 * @module tabs
 * @since 0.0.1
 * @updated 0.8.0 - Migrated to ComponentInitializer instance registry
 * @description Declarative initializer for `[data-ulu-tablist]` elements that instantiates `TabManager` instances and normalizes ARIA tab/panel attributes.
 */

import { TabManager } from "./tab-manager.js";
import { ComponentInitializer } from "../core/component.js";
import { ensureId } from "../utils/id.js";

/**
 * Tabs Component Initializer
 */
export const initializer = new ComponentInitializer({ 
  type: "tabs", 
  baseAttribute: "data-ulu-tablist"
});

/**
 * Init all instances currently in document
 */
export function init() {
  const initial = () => {
    initializer.init({
      coreEvents: ["pageModified"],
      withData: true,
      setup({ element, data, initialize }) {
        const result = setup(element, data);
        if (result?.tabManager && !result.tabManager.destroyed) {
          initialize(result.tabManager);
        }
      }
    });
  };

  if (document.readyState === "complete") {
    initial();
  } else {
    window.addEventListener("load", initial);
  }
}

/**
 * Setup a new TabManager instance
 * @param {HTMLElement} element Tablist Element
 * @param {Object} [options] Options to set as defaults
 * @returns {{ element: HTMLElement, options: Object, tabManager: TabManager }} Setup result containing the created TabManager instance
 */
export function setup(element, options = {}) {
  const config = { ...options };

  // Backwards compatibility, `vertical:true` implies `allArrows:true`
  if (config.vertical) {
    config.allArrows = true;
  }

  // Backwards compatibility, `openByUrlHash:true` implies `setUrlHash:true`
  // to replicate the behavior of the old aria-tablist library.
  if (config.openByUrlHash) {
    config.setUrlHash = true;
  }

  // Backwards compatibility, ensure `aria-controls` is present,
  // generating it from the legacy `aria-labelledby` pattern if needed.
  const tabs = [...element.children];
  
  tabs.forEach((tab) => {
    if (!tab.hasAttribute('aria-controls')) {
      // Find the panel using the old association method
      const panel = document.querySelector(`[aria-labelledby="${tab.id}"]`);
      if (panel) {
        ensureId(panel);
        tab.setAttribute('aria-controls', panel.id);
      }
    }
  });

  // Instantiate the new TabManager. It will find its own tabs/panels
  // and handle all URL hash and equal heights logic internally now
  const tabManager = new TabManager(element, config);

  return { element, options, tabManager };
}
