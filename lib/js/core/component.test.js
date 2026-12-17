import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { ComponentInitializer, ComponentInstance } from "./component.js";
import { dispatchCoreEvent } from "./events.js";

describe("ComponentInitializer", () => {
  const activeInitializers = [];

  function createInitializer(options) {
    const initializer = new ComponentInitializer(options);
    activeInitializers.push(initializer);
    return initializer;
  }

  beforeEach(() => {
    document.body.innerHTML = "";
  });

  afterEach(() => {
    while (activeInitializers.length) {
      activeInitializers.pop().removeListeners();
    }
    vi.restoreAllMocks();
  });

  it("should throw an error if required options are missing", () => {
    expect(() => new ComponentInitializer({})).toThrow(/Missing a required options/);
    expect(() => new ComponentInitializer({ type: "test" })).toThrow(/Missing a required options/);
  });

  it("should format attributes and selectors correctly", () => {
    const initializer = createInitializer({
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
    const initializer = createInitializer({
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
    const initializer = createInitializer({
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
    const initializer = createInitializer({
      type: "alert",
      baseAttribute: "data-ulu-alert"
    });

    document.body.innerHTML = `
      <div data-ulu-alert id="a1"></div>
      <div data-ulu-alert id="a2"></div>
    `;

    const setupFn = vi.fn(({ initialize }) => {
      initialize();
    });

    initializer.init({
      setup: setupFn
    });

    expect(setupFn).toHaveBeenCalledTimes(2);
    expect(document.querySelectorAll("[data-ulu-alert-init]").length).toBe(2);
  });

  it("should re-run setup and update on coreEvents like pageModified", () => {
    const initializer = createInitializer({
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

  it("should isolate setup errors so remaining elements still initialize", () => {
    const errorSpy = vi.spyOn(console, "error").mockImplementation(() => {});
    const initializer = createInitializer({
      type: "widget",
      baseAttribute: "data-ulu-widget"
    });

    document.body.innerHTML = `
      <div data-ulu-widget id="w1"></div>
      <div data-ulu-widget id="w2"></div>
      <div data-ulu-widget id="w3"></div>
    `;

    initializer.init({
      setup({ element, initialize }) {
        if (element.id === "w2") {
          throw new Error("Broken element");
        }
        initialize({ id: element.id });
      }
    });

    expect(document.getElementById("w1").hasAttribute("data-ulu-widget-init")).toBe(true);
    expect(document.getElementById("w2").hasAttribute("data-ulu-widget-init")).toBe(false);
    expect(document.getElementById("w3").hasAttribute("data-ulu-widget-init")).toBe(true);
    expect(initializer.getInstances().map(i => i.id)).toEqual(["w1", "w3"]);
    expect(errorSpy).toHaveBeenCalledTimes(1);
  });

  it("should catch rejected promises from async setup functions", async () => {
    const errorSpy = vi.spyOn(console, "error").mockImplementation(() => {});
    const initializer = createInitializer({
      type: "async-widget",
      baseAttribute: "data-ulu-async-widget"
    });

    document.body.innerHTML = `<div data-ulu-async-widget id="aw1"></div>`;

    initializer.init({
      async setup() {
        throw new Error("Async failure");
      }
    });

    await Promise.resolve();
    await Promise.resolve();

    expect(document.getElementById("aw1").hasAttribute("data-ulu-async-widget-init")).toBe(false);
    expect(errorSpy).toHaveBeenCalledTimes(1);
  });

  it("should register, retrieve, and destroy instances via WeakMap registry", () => {
    const initializer = createInitializer({
      type: "panel",
      baseAttribute: "data-ulu-panel"
    });

    document.body.innerHTML = `
      <section id="s1">
        <div data-ulu-panel id="p1"></div>
      </section>
      <section id="s2">
        <div data-ulu-panel id="p2"></div>
      </section>
    `;

    const destroySpies = {};

    initializer.init({
      setup({ element, initialize }) {
        const destroy = vi.fn();
        destroySpies[element.id] = destroy;
        initialize({ id: element.id, destroy });
      }
    });

    const p1 = document.getElementById("p1");
    const p2 = document.getElementById("p2");
    const s1 = document.getElementById("s1");

    expect(initializer.hasInstance(p1)).toBe(true);
    expect(initializer.getInstance(p1).id).toBe("p1");
    expect(initializer.getInstances().length).toBe(2);
    expect(initializer.getInstances(s1).map(i => i.id)).toEqual(["p1"]);

    // Destroy single element
    initializer.destroy(p1);
    expect(destroySpies.p1).toHaveBeenCalledTimes(1);
    expect(initializer.hasInstance(p1)).toBe(false);
    expect(initializer.getInstance(p1)).toBeUndefined();
    expect(p1.hasAttribute("data-ulu-panel-init")).toBe(false);
    expect(initializer.getInstances().map(i => i.id)).toEqual(["p2"]);

    // Destroy remaining via destroyAll
    initializer.destroyAll();
    expect(destroySpies.p2).toHaveBeenCalledTimes(1);
    expect(initializer.getInstances().length).toBe(0);
    expect(p2.hasAttribute("data-ulu-panel-init")).toBe(false);
  });

  it("should retrieve and destroy instances for keyed initializers without requiring key", () => {
    const initializer = createInitializer({
      type: "popover",
      baseAttribute: "data-ulu-popover"
    });

    document.body.innerHTML = `
      <button data-ulu-popover-trigger id="t1"></button>
      <button data-ulu-popover-trigger id="t2"></button>
    `;

    const destroyFn = vi.fn();

    initializer.init({
      key: "trigger",
      setup({ element, initialize }) {
        initialize({ id: element.id, destroy: destroyFn });
      }
    });

    expect(initializer.getInstances().map(i => i.id)).toEqual(["t1", "t2"]);
    expect(initializer.getInstances(document, "trigger").map(i => i.id)).toEqual(["t1", "t2"]);

    initializer.destroyAll();
    expect(destroyFn).toHaveBeenCalledTimes(2);
    expect(initializer.getInstances().length).toBe(0);
  });

  it("should deduplicate coreEvents listeners per key and allow removeListeners()", () => {
    const initializer = createInitializer({
      type: "modal",
      baseAttribute: "data-ulu-modal"
    });

    const setupMain = vi.fn(({ initialize }) => initialize());
    const setupTrigger = vi.fn(({ initialize }) => initialize());

    // Calling init twice for same key should not register duplicate listeners
    initializer.init({ coreEvents: ["pageModified"], setup: setupMain });
    initializer.init({ coreEvents: ["pageModified"], setup: setupMain });
    // Calling init for a different key on the same initializer should still register
    initializer.init({ key: "trigger", coreEvents: ["pageModified"], setup: setupTrigger });

    const el = document.createElement("div");
    el.setAttribute("data-ulu-modal", "");
    const trigger = document.createElement("button");
    trigger.setAttribute("data-ulu-modal-trigger", "");
    document.body.append(el, trigger);

    dispatchCoreEvent("pageModified", document);
    expect(setupMain).toHaveBeenCalledTimes(1);
    expect(setupTrigger).toHaveBeenCalledTimes(1);

    // After removeListeners, pageModified should no longer invoke setup
    initializer.removeListeners();
    const el2 = document.createElement("div");
    el2.setAttribute("data-ulu-modal", "");
    document.body.appendChild(el2);

    dispatchCoreEvent("pageModified", document);
    expect(setupMain).toHaveBeenCalledTimes(1);
  });

  it("should unregister element automatically when a registered ComponentInstance is destroyed directly", () => {
    const initializer = createInitializer({
      type: "demo",
      baseAttribute: "data-ulu-demo"
    });

    document.body.innerHTML = `<div data-ulu-demo id="d1"></div>`;
    const el = document.getElementById("d1");

    class DemoComponent extends ComponentInstance {
      constructor(element) {
        super({ type: "demo", name: "Demo", element });
      }
    }

    initializer.init({
      setup({ element, initialize }) {
        initialize(new DemoComponent(element));
      }
    });

    const instance = initializer.getInstance(el);
    expect(instance).toBeInstanceOf(DemoComponent);
    expect(el.hasAttribute("data-ulu-demo-init")).toBe(true);

    // Destroying instance directly should clean up initializer state too
    instance.destroy();
    expect(instance.destroyed).toBe(true);
    expect(initializer.hasInstance(el)).toBe(false);
    expect(el.hasAttribute("data-ulu-demo-init")).toBe(false);
  });
});

describe("ComponentInstance", () => {
  class SampleComponent extends ComponentInstance {
    static defaults = {
      speed: 200,
      enabled: true
    };

    constructor(element, options = {}) {
      super({
        type: "sample",
        name: "SampleComponent",
        element,
        options
      });
    }
  }

  beforeEach(() => {
    document.body.innerHTML = "";
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it("should merge static defaults with user options and configure logger", () => {
    const el = document.createElement("div");
    const instance = new SampleComponent(el, { speed: 500 });

    expect(instance.type).toBe("sample");
    expect(instance.element).toBe(el);
    expect(instance.options).toEqual({ speed: 500, enabled: true });
    expect(instance.logger.name).toBe("SampleComponent");
    expect(instance.destroyed).toBe(false);
  });

  it("should support custom defaults override and fallback logger names", () => {
    const base = new ComponentInstance({
      type: "custom",
      defaults: { a: 1, b: 2 },
      options: { b: 3 }
    });
    expect(base.options).toEqual({ a: 1, b: 3 });
    expect(base.logger.name).toBe("custom");

    const anon = new ComponentInstance();
    expect(anon.logger.name).toBe("ComponentInstance");
  });

  it("should attach listeners via on() and automatically remove them on destroy()", () => {
    const el = document.createElement("button");
    document.body.appendChild(el);
    const instance = new SampleComponent(el);

    const onClick = vi.fn();
    const onCapture = vi.fn();
    instance.on(el, "click", onClick);
    instance.on(el, "click", onCapture, true);

    el.click();
    expect(onClick).toHaveBeenCalledTimes(1);
    expect(onCapture).toHaveBeenCalledTimes(1);

    instance.destroy();
    el.click();
    expect(onClick).toHaveBeenCalledTimes(1);
    expect(onCapture).toHaveBeenCalledTimes(1);
  });

  it("should run registered cleanups in LIFO order and be idempotent", () => {
    const instance = new SampleComponent(document.createElement("div"));
    const order = [];

    instance.addCleanup(() => order.push("first"));
    instance.addCleanup(() => order.push("second"));

    instance.destroy();
    instance.destroy();

    expect(order).toEqual(["second", "first"]);
    expect(instance.destroyed).toBe(true);

    // Adding a cleanup after destroy runs immediately
    const lateCleanup = vi.fn();
    instance.addCleanup(lateCleanup);
    expect(lateCleanup).toHaveBeenCalledTimes(1);
  });

  it("should isolate errors thrown in cleanup callbacks", () => {
    const errorSpy = vi.spyOn(console, "error").mockImplementation(() => {});
    const instance = new SampleComponent(document.createElement("div"));
    const second = vi.fn();

    instance.addCleanup(second);
    instance.addCleanup(() => {
      throw new Error("Cleanup boom");
    });

    expect(() => instance.destroy()).not.toThrow();
    expect(second).toHaveBeenCalledTimes(1);
    expect(errorSpy).toHaveBeenCalledTimes(1);
  });

  it("should dispatch ULU-namespaced custom events via emit()", () => {
    const el = document.createElement("div");
    document.body.appendChild(el);
    const instance = new SampleComponent(el);

    const handler = vi.fn();
    document.addEventListener("ulu:sample:change", handler);

    instance.emit("change", { active: true });

    expect(handler).toHaveBeenCalledTimes(1);
    expect(handler.mock.calls[0][0].detail).toEqual({ active: true });

    document.removeEventListener("ulu:sample:change", handler);
  });

  it("should emit ulu:<eventName> when type is omitted and return false with no target", () => {
    const el = document.createElement("div");
    const instance = new ComponentInstance({ element: el });
    const handler = vi.fn();
    el.addEventListener("ulu:ready", handler);

    expect(instance.emit("ready", { ok: true })).toBe(true);
    expect(handler).toHaveBeenCalledTimes(1);

    const noTarget = new ComponentInstance();
    expect(noTarget.emit("ready")).toBe(false);
  });
});
