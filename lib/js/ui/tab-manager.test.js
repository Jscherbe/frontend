import { describe, it, expect, vi, beforeEach } from "vitest";
import { TabManager } from "./tab-manager.js";

describe("TabManager", () => {
  let container;
  let tablist;
  let tabs;
  let panels;

  beforeEach(() => {
    document.body.innerHTML = `
      <div id="container">
        <div id="my-tablist">
          <button id="tab-1" aria-controls="panel-1">Tab 1</button>
          <button id="tab-2" aria-controls="panel-2">Tab 2</button>
          <button id="tab-3" aria-controls="panel-3">Tab 3</button>
        </div>
        <div id="panel-1">Panel 1 Content</div>
        <div id="panel-2">Panel 2 Content</div>
        <div id="panel-3">Panel 3 Content</div>
      </div>
    `;

    container = document.getElementById("container");
    tablist = document.getElementById("my-tablist");
    tabs = Array.from(tablist.children);
    panels = [
      document.getElementById("panel-1"),
      document.getElementById("panel-2"),
      document.getElementById("panel-3")
    ];
  });

  it("should initialize ARIA attributes and activate initial tab (0 by default)", () => {
    const manager = new TabManager(tablist);

    expect(tablist.getAttribute("role")).toBe("tablist");

    // Tab 0 should be active
    expect(tabs[0].getAttribute("role")).toBe("tab");
    expect(tabs[0].getAttribute("aria-selected")).toBe("true");
    expect(tabs[0].getAttribute("tabindex")).toBe("0");
    expect(panels[0].getAttribute("role")).toBe("tabpanel");
    expect(panels[0].getAttribute("aria-labelledby")).toBe("tab-1");
    expect(panels[0].hidden).toBe(false);

    // Tab 1 & 2 should be inactive
    expect(tabs[1].getAttribute("aria-selected")).toBe("false");
    expect(tabs[1].getAttribute("tabindex")).toBe("-1");
    expect(panels[1].hidden).toBe(true);

    expect(tabs[2].getAttribute("aria-selected")).toBe("false");
    expect(tabs[2].getAttribute("tabindex")).toBe("-1");
    expect(panels[2].hidden).toBe(true);

    manager.destroy();
  });

  it("should activate tab on click", () => {
    const onChange = vi.fn();
    const manager = new TabManager(tablist, { onChange });

    tabs[1].click();

    expect(manager.currentIndex).toBe(1);
    expect(tabs[0].getAttribute("aria-selected")).toBe("false");
    expect(panels[0].hidden).toBe(true);

    expect(tabs[1].getAttribute("aria-selected")).toBe("true");
    expect(tabs[1].getAttribute("tabindex")).toBe("0");
    expect(panels[1].hidden).toBe(false);

    expect(onChange).toHaveBeenCalledTimes(1);
    expect(onChange.mock.calls[0][0].index).toBe(1);
    expect(onChange.mock.calls[0][1].index).toBe(0);

    manager.destroy();
  });

  it("should activate tab by ID using activateById", () => {
    const manager = new TabManager(tablist);

    manager.activateById("tab-3");
    expect(manager.currentIndex).toBe(2);
    expect(panels[2].hidden).toBe(false);
    expect(tabs[2].getAttribute("aria-selected")).toBe("true");

    manager.destroy();
  });

  it("should support keyboard navigation in horizontal mode", () => {
    const manager = new TabManager(tablist);

    // Start at tab 0, press ArrowRight -> moves to 1
    tabs[0].dispatchEvent(new KeyboardEvent("keydown", { key: "ArrowRight", bubbles: true }));
    expect(manager.currentIndex).toBe(1);
    expect(panels[1].hidden).toBe(false);

    // Press ArrowRight again -> moves to 2
    tabs[1].dispatchEvent(new KeyboardEvent("keydown", { key: "ArrowRight", bubbles: true }));
    expect(manager.currentIndex).toBe(2);

    // Press ArrowRight on last tab -> wraps around to 0
    tabs[2].dispatchEvent(new KeyboardEvent("keydown", { key: "ArrowRight", bubbles: true }));
    expect(manager.currentIndex).toBe(0);

    // Press ArrowLeft on tab 0 -> wraps around to 2
    tabs[0].dispatchEvent(new KeyboardEvent("keydown", { key: "ArrowLeft", bubbles: true }));
    expect(manager.currentIndex).toBe(2);

    // Press Home -> moves to 0
    tabs[2].dispatchEvent(new KeyboardEvent("keydown", { key: "Home", bubbles: true }));
    expect(manager.currentIndex).toBe(0);

    // Press End -> moves to 2
    tabs[0].dispatchEvent(new KeyboardEvent("keydown", { key: "End", bubbles: true }));
    expect(manager.currentIndex).toBe(2);

    manager.destroy();
  });

  it("should clean up attributes and listeners on destroy", () => {
    const manager = new TabManager(tablist);

    manager.destroy();

    expect(tablist.hasAttribute("role")).toBe(false);
    tabs.forEach(tab => {
      expect(tab.hasAttribute("role")).toBe(false);
      expect(tab.hasAttribute("aria-selected")).toBe(false);
      expect(tab.hasAttribute("tabindex")).toBe(false);
    });
    panels.forEach(panel => {
      expect(panel.hasAttribute("role")).toBe(false);
      expect(panel.hasAttribute("aria-labelledby")).toBe(false);
      expect(panel.hidden).toBe(false);
    });
  });
});

