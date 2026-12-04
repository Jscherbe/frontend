import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";
import { setupDialog } from "./dialog.js";

/**
 * Helper to flush MutationObserver microtasks
 */
const flushMutations = () => new Promise((resolve) => setTimeout(resolve, 0));

describe("Dialog lifecycle events", () => {
  let container;
  let dialog;
  let instance;

  beforeEach(() => {
    document.body.innerHTML = `
      <div id="wrapper">
        <dialog id="test-dialog" data-ulu-dialog>
          <p>Dialog content</p>
          <button type="button" data-ulu-dialog-close>Close</button>
        </dialog>
      </div>
    `;
    container = document.getElementById("wrapper");
    dialog = document.getElementById("test-dialog");
  });

  afterEach(() => {
    if (instance) {
      instance.destroy();
      instance = null;
    }
  });

  it("dispatches bubbling ulu:dialog:open and ulu:dialog:close for modal dialogs (showModal)", async () => {
    instance = setupDialog(dialog, { preventScroll: false });

    const onOpen = vi.fn();
    const onClose = vi.fn();
    const onBubbleOpen = vi.fn();
    const onBubbleClose = vi.fn();

    dialog.addEventListener("ulu:dialog:open", onOpen);
    dialog.addEventListener("ulu:dialog:close", onClose);
    container.addEventListener("ulu:dialog:open", onBubbleOpen);
    container.addEventListener("ulu:dialog:close", onBubbleClose);

    dialog.showModal();
    await flushMutations();

    expect(onOpen).toHaveBeenCalledTimes(1);
    expect(onOpen.mock.calls[0][0].detail.dialog).toBe(dialog);
    expect(onOpen.mock.calls[0][0].bubbles).toBe(true);
    expect(onBubbleOpen).toHaveBeenCalledTimes(1);

    dialog.close();
    await flushMutations();

    expect(onClose).toHaveBeenCalledTimes(1);
    expect(onClose.mock.calls[0][0].detail.dialog).toBe(dialog);
    expect(onClose.mock.calls[0][0].bubbles).toBe(true);
    expect(onBubbleClose).toHaveBeenCalledTimes(1);
  });

  it("dispatches bubbling ulu:dialog:open and ulu:dialog:close for non-modal dialogs (show)", async () => {
    instance = setupDialog(dialog, { nonModal: true });

    const onOpen = vi.fn();
    const onClose = vi.fn();

    container.addEventListener("ulu:dialog:open", onOpen);
    container.addEventListener("ulu:dialog:close", onClose);

    dialog.show();
    await flushMutations();

    expect(onOpen).toHaveBeenCalledTimes(1);
    expect(onOpen.mock.calls[0][0].detail.dialog).toBe(dialog);

    dialog.close();
    await flushMutations();

    expect(onClose).toHaveBeenCalledTimes(1);
    expect(onClose.mock.calls[0][0].detail.dialog).toBe(dialog);
  });

  it("stops dispatching events after destroy()", async () => {
    instance = setupDialog(dialog, { preventScroll: false });

    const onOpen = vi.fn();
    dialog.addEventListener("ulu:dialog:open", onOpen);

    instance.destroy();
    instance = null;

    dialog.showModal();
    await flushMutations();

    expect(onOpen).not.toHaveBeenCalled();
  });
});

