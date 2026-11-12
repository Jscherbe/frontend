import { describe, it, expect, vi, beforeEach } from "vitest";
import { Collapsible } from "./collapsible.js";

describe("Collapsible", () => {
  let trigger;
  let content;

  beforeEach(() => {
    document.body.innerHTML = `
      <button id="test-trigger">Toggle Content</button>
      <div id="test-content">Collapsible Body</div>
    `;

    trigger = document.getElementById("test-trigger");
    content = document.getElementById("test-content");
  });

  it("should initialize attributes and initial closed state", () => {
    const item = new Collapsible({ trigger, content });

    expect(trigger.getAttribute("role")).toBe("button");
    expect(trigger.getAttribute("aria-controls")).toBe("test-content");
    expect(content.getAttribute("aria-labelledby")).toBe("test-trigger");

    expect(trigger.getAttribute("aria-expanded")).toBe("false");
    expect(trigger.classList.contains("is-active")).toBe(false);
    expect(content.classList.contains("is-active")).toBe(false);
    expect(item.isOpen).toBe(false);

    item.destroy();
  });

  it("should support startOpen: true option", () => {
    const item = new Collapsible({ trigger, content }, { startOpen: true });

    expect(item.isOpen).toBe(true);
    expect(trigger.getAttribute("aria-expanded")).toBe("true");
    expect(trigger.classList.contains("is-active")).toBe(true);
    expect(content.classList.contains("is-active")).toBe(true);

    item.destroy();
  });

  it("should toggle open and closed states on click", () => {
    const onChange = vi.fn();
    const item = new Collapsible({ trigger, content }, { onChange });

    // Initial setup invokes onChange with initial closed state
    expect(onChange).toHaveBeenCalledTimes(1);
    expect(onChange.mock.calls[0][0].isOpen).toBe(false);

    // Click to open
    trigger.click();
    expect(item.isOpen).toBe(true);
    expect(trigger.getAttribute("aria-expanded")).toBe("true");
    expect(trigger.classList.contains("is-active")).toBe(true);
    expect(content.classList.contains("is-active")).toBe(true);
    expect(onChange).toHaveBeenCalledTimes(2);
    expect(onChange.mock.calls[1][0].isOpen).toBe(true);

    // Click to close
    trigger.click();
    expect(item.isOpen).toBe(false);
    expect(trigger.getAttribute("aria-expanded")).toBe("false");
    expect(trigger.classList.contains("is-active")).toBe(false);
    expect(content.classList.contains("is-active")).toBe(false);
    expect(onChange).toHaveBeenCalledTimes(3);
    expect(onChange.mock.calls[2][0].isOpen).toBe(false);

    item.destroy();
  });

  it("should dispatch ulu:collapsible:change CustomEvent on trigger", () => {
    const item = new Collapsible({ trigger, content });
    const listener = vi.fn();
    trigger.addEventListener("ulu:collapsible:change", listener);

    item.open();

    expect(listener).toHaveBeenCalledTimes(1);
    const event = listener.mock.calls[0][0];
    expect(event.detail.isOpen).toBe(true);
    expect(event.detail.collapsible).toBe(item);

    item.destroy();
  });

  it("should close on Escape key when escapeCloses: true", () => {
    const item = new Collapsible({ trigger, content }, { escapeCloses: true });
    item.open();
    expect(item.isOpen).toBe(true);

    document.dispatchEvent(new KeyboardEvent("keydown", { key: "Escape" }));
    expect(item.isOpen).toBe(false);

    item.destroy();
  });

  it("should close on outside click when clickOutsideCloses: true", () => {
    const outsideEl = document.createElement("div");
    document.body.appendChild(outsideEl);

    const item = new Collapsible({ trigger, content }, { clickOutsideCloses: true });
    item.open();
    expect(item.isOpen).toBe(true);

    // Click inside content should NOT close
    content.dispatchEvent(new MouseEvent("click", { bubbles: true }));
    expect(item.isOpen).toBe(true);

    // Click outside should close
    outsideEl.dispatchEvent(new MouseEvent("click", { bubbles: true }));
    expect(item.isOpen).toBe(false);

    item.destroy();
  });

  it("should remove event listeners on destroy", () => {
    const item = new Collapsible({ trigger, content });
    item.destroy();

    trigger.click();
    expect(item.isOpen).toBe(false);
    expect(trigger.getAttribute("aria-expanded")).toBe("false");
  });
});

