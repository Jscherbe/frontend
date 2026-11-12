import { describe, it, expect, vi, beforeEach } from "vitest";
import { ComponentInitializer } from "./component.js";
import { dispatchCoreEvent } from "./events.js";

describe("ComponentInitializer", () => {
  beforeEach(() => {
    document.body.innerHTML = "";
  });

  it("should throw an error if required options are missing", () => {
    expect(() => new ComponentInitializer({})).toThrow(/Missing a required options/);
    expect(() => new ComponentInitializer({ type: "test" })).toThrow(/Missing a required options/);
  });

  it("should format attributes and selectors correctly", () => {
    const initializer = new ComponentInitializer({
      type: "dialog",
      baseAttribute: "data-ulu-dialog"
    });

    expect(initializer.getAttribute()).toBe("data-ulu-dialog");
    expect(initializer.getAttribute("trigger")).toBe("data-ulu-dialog-trigger");
    expect(initializer.getAttribute("init")).toBe("data-ulu-dialog-init");

    expect(initializer.attributeSelector()).toBe("[data-ulu-dialog]");
    expect(initializer.attributeSelector("trigger")).toBe("[data-ulu-dialog-trigger]");
    expect(initializer.attributeSelectorInitial()).toBe("[data-ulu-dialog]:not([data-ulu-dialog-init])");
    expect(initializer.attributeSelectorInitialized()).toBe("[data-ulu-dialog][data-ulu-dialog-init]");
  });

  it("should query initial elements and provide initialize helper", () => {
    const initializer = new ComponentInitializer({
      type: "box",
      baseAttribute: "data-ulu-box"
    });

    document.body.innerHTML = `
      <div data-ulu-box id="b1"></div>
      <div data-ulu-box data-ulu-box-init id="b2"></div>
      <div data-ulu-box id="b3"></div>
    `;

    const initialItems = initializer.queryAllInitial();
    expect(initialItems.length).toBe(2);
    expect(initialItems[0].element.id).toBe("b1");
    expect(initialItems[1].element.id).toBe("b3");

    // Initialize first element
    initialItems[0].initialize();
    expect(initialItems[0].element.hasAttribute("data-ulu-box-init")).toBe(true);

    // Query again - now only b3 should be uninitialized
    const remaining = initializer.queryAllInitial();
    expect(remaining.length).toBe(1);
    expect(remaining[0].element.id).toBe("b3");
  });

  it("should extract JSON and plain data from elements", () => {
    const initializer = new ComponentInitializer({
      type: "card",
      baseAttribute: "data-ulu-card"
    });

    document.body.innerHTML = `
      <div data-ulu-card='{ "theme": "dark", "count": 5 }' id="c1"></div>
      <div data-ulu-card="plain-string" id="c2"></div>
    `;

    const items = initializer.queryAllInitial(null, true);
    expect(items[0].data).toEqual({ theme: "dark", count: 5 });
    expect(items[1].data).toBe("plain-string");
  });

  it("should run setup for each element on init and mark as initialized", () => {
    const initializer = new ComponentInitializer({
      type: "alert",
      baseAttribute: "data-ulu-alert"
    });

    document.body.innerHTML = `
      <div data-ulu-alert id="a1"></div>
      <div data-ulu-alert id="a2"></div>
    `;

    const setupFn = vi.fn(({ element, initialize }) => {
      initialize();
    });

    initializer.init({
      setup: setupFn
    });

    expect(setupFn).toHaveBeenCalledTimes(2);
    expect(document.querySelectorAll("[data-ulu-alert-init]").length).toBe(2);
  });

  it("should re-run setup and update on coreEvents like pageModified", () => {
    const initializer = new ComponentInitializer({
      type: "badge",
      baseAttribute: "data-ulu-badge"
    });

    document.body.innerHTML = `<div data-ulu-badge id="bg1"></div>`;

    const setupFn = vi.fn(({ initialize }) => initialize());
    const updateFn = vi.fn();

    initializer.init({
      setup: setupFn,
      update: updateFn,
      coreEvents: ["pageModified"]
    });

    expect(setupFn).toHaveBeenCalledTimes(1);

    // Add a new element dynamically to DOM
    const newBadge = document.createElement("div");
    newBadge.setAttribute("data-ulu-badge", "");
    newBadge.id = "bg2";
    document.body.appendChild(newBadge);

    // Dispatch core pageModified event
    dispatchCoreEvent("pageModified", document);

    // setupFn should run for the newly added element
    expect(setupFn).toHaveBeenCalledTimes(2);
    // updateFn should run for the initialized elements
    expect(updateFn).toHaveBeenCalledTimes(2);
  });
});

