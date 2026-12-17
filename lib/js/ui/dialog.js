/**
 * @module dialog
 * @since 0.0.1
 * @description Styling-agnostic behavior for native HTML `<dialog>` elements (`data-ulu-dialog`), handling open/close triggers, scroll locking, outside-click dismissal, and media pausing.
 */

import { createUluEvent, getUluEventName } from "../core/events.js";
import { ComponentInitializer } from "../core/component.js";
import { Logger } from "../core/logger.js";
import { wasClickOutside, preventScroll as setupPreventScroll } from "@ulu/utils/browser/dom.js";
import { pauseVideos as pauseYoutubeVideos, prepVideos as prepYoutubeVideos } from "../utils/pause-youtube-video.js";
import { observeDialogToggle } from "../utils/dialog.js";

const logger = new Logger("Dialog");

/**
 * Base attribute for a dialog
 */
export const baseAttribute = "data-ulu-dialog"; // Exposed for modal builder

/**
 * Dialog Component Initializer
 */
export const initializer = new ComponentInitializer({ type: "dialog", baseAttribute });

/**
 * Attribute for close buttons within a dialog
 */
export const closeAttribute = initializer.getAttribute("close"); // Exposed for modal builder

/**
 * Dialog Defaults 
 * - Can be overridden using data-attributes
 */
export const defaults = {
  /**
   * Use non-modal interface for dialog
   */
  nonModal: false,
  /**
   * Move the dialog to the document end (hoist out of content)
   * - helpful if dialogs are within editor body, etc
   */
  documentEnd: false,
  /**
   * Requires styling that reduces any padding/border on dialog
   */
  clickOutsideCloses: true,
  /**
   * Whether or not to pause videos when dialog closes (currently just youtube and native)
   */
  pauseVideos: true,
  /**
   * When open and not non-modal, the body is prevented from scrolling (defaults to true).
   */
  preventScroll: true,
  /**
   * Compensate for layout shift when preventing scroll. Which adds padding equal to scrollbars 
   * width while dialog is open
   */
  preventScrollShift: true,
};


// Current default objects (user can override these)
let currentDefaults = { ...defaults };

/**
 * @param {Object} options Change options used as default for dialogs, can then be overridden by data attribute settings on element
 */
export function setDefaults(options) {
  currentDefaults = Object.assign({}, currentDefaults, options);
}

/**
 * Initialize everything in document
 * - This will only initialize elements once, it is safe to call on page changes
 */
export function init() {
  // Initialize all the dialogs
  initializer.init({
    coreEvents: ["pageModified"],
    withData: true,
    setup({ element, initialize, data }) {
      const instance = setupDialog(element, data);
      initialize(instance);
    }
  });

  // Initialize all triggers (things that trigger opening a dialog)
  initializer.init({
    key: "trigger",
    coreEvents: ["pageModified"],
    withData: true,
    setup({ element, initialize, data: dialogId }) {
      const instance = setupTrigger(element, dialogId);
      initialize(instance);
    }
  });
}

/**
 * Setup click handlers on a trigger
 * @param {Node} trigger Trigger button element
 * @param {String} dialogId The dialog's id to open
 */
export function setupTrigger(trigger, dialogId) {
  trigger.addEventListener("click", handleTrigger);

  function handleTrigger(event) {
    
    // If a link is used (not recommended) we need to prevent 
    // the page from scrolling
    const closestLink = event.target.closest("a");
    if (closestLink) {
      event.preventDefault();
    }
    
    const dialog = document.getElementById(dialogId);
    if (!dialog) {
      logger.error("Could not locate dialog (id)", dialogId);
      return;
    }
    if (dialog?.tagName?.toLowerCase() !== "dialog") {
      logger.error("Attempted to trigger non <dialog> element. Did you mean to use modal builder?");
      return;
    }
    const options = getDialogOptions(dialog);
    dialog[options.nonModal ? "show" : "showModal"]();
  }

  return {
    destroy: () => {
      trigger.removeEventListener("click", handleTrigger);
    }
  };
}

/**
 * Setup click handlers for a dialog
 * @param {Node} dialog 
 */
export function setupDialog(dialog, userOptions) {
  const options = Object.assign({}, currentDefaults, userOptions);
  const body = document.body;
  const { preventScrollShift: preventShift } = options;
  let observerResult = null;

  // Stores active pointerId for resizer until after the whole pointer event series 
  // is finished which is after the click is complete
  let activeResizePointer;

  dialog.addEventListener(getUluEventName("resizer:start"), handleResizeStart);
  dialog.addEventListener(getUluEventName("resizer:end"), handleResizeEnd);
  dialog.addEventListener("click", handleClicks);

  if (options.documentEnd) {
    body.appendChild(dialog);
  }
  if (options.pauseVideos) {
    prepVideos(dialog);
  }

  // Cache restore function for preventScroll
  let restoreScroll = null;

  // FOR THE FUTURE: 
  // The toggle event is the preferred method but has poor support in Safari currently. 
  // Uncomment and remove the MutationObserver below once support improves.
  // dialog.addEventListener("toggle", (event) => { ... });

  // Workaround for Safari: use MutationObserver to watch for 'open' attribute changes
  // Runs unconditionally so ulu:dialog:open and ulu:dialog:close fire for all dialogs
  observerResult = observeDialogToggle(dialog, (isOpen) => {
    if (isOpen) {
      // Allow preventScroll if it is a modal dialog
      // Caching value of overflow before setting so we don't assume what its initial value is
      if (!options.nonModal && options.preventScroll) {
        restoreScroll = setupPreventScroll({ preventShift });
      }
      dialog.dispatchEvent(createUluEvent("dialog:open", { dialog }));
    } else {
      if (restoreScroll) {
        restoreScroll();
        restoreScroll = null;
      }
      if (options.pauseVideos) {
        pauseVideos(dialog);
      }
      dialog.dispatchEvent(createUluEvent("dialog:close", { dialog }));
    }
  });

  function handleClicks(event) {
    const { target } = event;
    const targetIsDialog = target === dialog;
    const closeFromButton = target.closest(initializer.attributeSelector("close"));
    const allowCloseOutside = !activeResizePointer && options.clickOutsideCloses;
    const closeFromOutside = allowCloseOutside && targetIsDialog && wasClickOutside(dialog, event);
    if (closeFromOutside || closeFromButton) {
      dialog.close();
    }
  }
  function handleResizeStart(event) {
    activeResizePointer = event.pointerId;
  }
  function handleResizeEnd(event) {
    if (activeResizePointer === event.pointerId) {
      // next event cycle (after click/pointer events finish in current)
      setTimeout(() => { activeResizePointer = null; }, 0);
    }
  }

  return {
    destroy: () => {
      if (observerResult) observerResult.destroy();
      if (restoreScroll) {
        restoreScroll();
        restoreScroll = null;
      }
      dialog.removeEventListener(getUluEventName("resizer:start"), handleResizeStart);
      dialog.removeEventListener(getUluEventName("resizer:end"), handleResizeEnd);
      dialog.removeEventListener("click", handleClicks);
    }
  };
} 

/**
 * For a given dialog, get it's options (from data attribute)
 * @param {Node} dialog 
 * @returns {Object}
 */
export function getDialogOptions(dialog) {
  return Object.assign({}, currentDefaults, initializer.getData(dialog));
}

/**
 * Pause native and youtube videos for a given dialog
 */
function prepVideos(dialog) {
  prepYoutubeVideos(dialog);
}

/**
 * Prep videos to be paused for a given dialog
 */
function pauseVideos(dialog) {
  pauseYoutubeVideos(dialog);
  const nativeVideos = dialog.querySelectorAll("video");
  nativeVideos.forEach(video => video.pause());
}

