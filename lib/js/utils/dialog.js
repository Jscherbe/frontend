/**
 * @module utils/dialog
 * @since 0.3.0
 * @description MutationObserver utility (`observeDialogToggle`) for reliably detecting `<dialog open>` state changes across browsers.
 */

/**
 * Workaround for poor Safari support of the dialog 'toggle' event.
 * Watches for changes to the 'open' attribute and fires a callback.
 * 
 * @param {HTMLDialogElement} dialog The dialog element to observe
 * @param {Function} callback Function to call when the open state changes. Receives boolean indicating open state.
 * @returns {Object} Object with a destroy method to disconnect the observer
 */
export function observeDialogToggle(dialog, callback) {
  const observer = new MutationObserver((mutations) => {
    mutations.forEach((mutation) => {
      if (mutation.attributeName === "open") {
        const isOpen = dialog.hasAttribute("open");
        callback(isOpen);
      }
    });
  });

  observer.observe(dialog, { attributes: true, attributeFilter: ["open"] });

  return {
    destroy: () => observer.disconnect()
  };
}
