import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";
import { Drilldown, init, initializer } from "./drilldown.js";
import { createUluEvent } from "../core/events.js";

function createDrilldownMarkup(configAttr = "") {
  const attr = configAttr ? `data-ulu-drilldown='${ configAttr }'` : "data-ulu-drilldown";
  return `
    <div id="dd" class="drilldown" ${ attr }>
      <div class="drilldown__panel" data-ulu-drilldown-panel="main">
        <a id="main-link" href="#guide">Guides</a>
        <button id="to-js" type="button" data-ulu-drilldown-target="javascript">JavaScript</button>
        <button id="to-scss" type="button" data-ulu-drilldown-target="scss">SCSS</button>
      </div>

      <div class="drilldown__panel" data-ulu-drilldown-panel="javascript" data-ulu-drilldown-parent="main">
        <button id="js-back" type="button" data-ulu-drilldown-back>Back to Main</button>
        <button id="to-ui" type="button" data-ulu-drilldown-target="ui">UI Modules</button>
      </div>

      <div class="drilldown__panel" data-ulu-drilldown-panel="ui" data-ulu-drilldown-parent="javascript">
        <button id="ui-back" type="button" data-ulu-drilldown-back>Back to JS</button>
        <button id="ui-back-main" type="button" data-ulu-drilldown-back="main">Back to Main</button>
        <a id="ui-focus-target" href="#drilldown" data-ulu-drilldown-focus>Drilldown</a>
      </div>

      <div class="drilldown__panel" data-ulu-drilldown-panel="scss" data-ulu-drilldown-parent="main">
        <p>Static panel with no focusable children</p>
      </div>
    </div>
  `;
}

describe("Drilldown", () => {
  let container;
  let instance;

  afterEach(() => {
    if (instance) {
      instance.destroy();
      instance = null;
    }
    initializer.removeListeners();
    document.body.innerHTML = "";
  });

  describe("Initialization", () => {
    it("defaults to the first panel in DOM order when initial is omitted", () => {
      document.body.innerHTML = createDrilldownMarkup();
      container = document.getElementById("dd");
      instance = new Drilldown(container);

      expect(instance.activeId).toBe("main");
      expect(instance.stack).toEqual(["main"]);

      const mainPanel = container.querySelector("[data-ulu-drilldown-panel=\"main\"]");
      const jsPanel = container.querySelector("[data-ulu-drilldown-panel=\"javascript\"]");

      expect(mainPanel.classList.contains("is-active")).toBe(true);
      expect(mainPanel.inert).toBe(false);
      expect(mainPanel.hasAttribute("aria-hidden")).toBe(false);

      expect(jsPanel.classList.contains("is-active")).toBe(false);
      expect(jsPanel.inert).toBe(true);
      expect(jsPanel.getAttribute("aria-hidden")).toBe("true");
    });

    it("starts on the specified initial panel and pre-seeds stack from 2-level and 3-level parent chains", () => {
      document.body.innerHTML = createDrilldownMarkup();
      container = document.getElementById("dd");

      // 2-level deep
      instance = new Drilldown(container, { initial: "javascript" });
      expect(instance.activeId).toBe("javascript");
      expect(instance.stack).toEqual(["main", "javascript"]);
      instance.destroy();

      // 3-level deep
      instance = new Drilldown(container, { initial: "ui" });
      expect(instance.activeId).toBe("ui");
      expect(instance.stack).toEqual(["main", "javascript", "ui"]);
    });

    it("handles cyclic data-ulu-drilldown-parent chains safely without infinite loops", () => {
      document.body.innerHTML = `
        <div id="cyclic" class="drilldown" data-ulu-drilldown>
          <div data-ulu-drilldown-panel="a" data-ulu-drilldown-parent="b">A</div>
          <div data-ulu-drilldown-panel="b" data-ulu-drilldown-parent="a">B</div>
        </div>
      `;
      container = document.getElementById("cyclic");
      instance = new Drilldown(container, { initial: "b" });

      expect(instance.activeId).toBe("b");
      expect(instance.stack).toEqual(["a", "b"]);
    });

    it("initializes declaratively via init() using JSON config", () => {
      document.body.innerHTML = createDrilldownMarkup("{ \"initial\": \"javascript\" }");
      container = document.getElementById("dd");
      init();

      instance = initializer.getInstance(container);
      expect(instance).toBeInstanceOf(Drilldown);
      expect(instance.activeId).toBe("javascript");
      expect(container.hasAttribute("data-ulu-drilldown-init")).toBe(true);
    });
  });

  describe("Navigation (push, back, goTo, reset)", () => {
    beforeEach(() => {
      document.body.innerHTML = createDrilldownMarkup();
      container = document.getElementById("dd");
      instance = new Drilldown(container);
    });

    it("pushes target panel on clicking [data-ulu-drilldown-target] and updates active/inert states", () => {
      const toJs = document.getElementById("to-js");
      toJs.click();

      expect(instance.activeId).toBe("javascript");
      expect(instance.stack).toEqual(["main", "javascript"]);

      const mainPanel = container.querySelector("[data-ulu-drilldown-panel=\"main\"]");
      const jsPanel = container.querySelector("[data-ulu-drilldown-panel=\"javascript\"]");

      expect(mainPanel.inert).toBe(true);
      expect(mainPanel.getAttribute("aria-hidden")).toBe("true");
      expect(mainPanel.classList.contains("is-active")).toBe(false);

      expect(jsPanel.inert).toBe(false);
      expect(jsPanel.hasAttribute("aria-hidden")).toBe(false);
      expect(jsPanel.classList.contains("is-active")).toBe(true);
    });

    it("pops back on clicking [data-ulu-drilldown-back] and is a no-op on root panel", () => {
      // No-op on root
      expect(instance.back()).toBe(false);
      expect(instance.activeId).toBe("main");

      // Push then back
      document.getElementById("to-js").click();
      expect(instance.activeId).toBe("javascript");

      document.getElementById("js-back").click();
      expect(instance.activeId).toBe("main");
      expect(instance.stack).toEqual(["main"]);
    });

    it("navigates back to a specific panel when [data-ulu-drilldown-back=\"id\"] is clicked", () => {
      document.getElementById("to-js").click();
      document.getElementById("to-ui").click();
      expect(instance.stack).toEqual(["main", "javascript", "ui"]);

      document.getElementById("ui-back-main").click();
      expect(instance.activeId).toBe("main");
      expect(instance.stack).toEqual(["main"]);
    });

    it("jumps directly via goTo() and rebuilds the stack", () => {
      instance.goTo("ui");
      expect(instance.activeId).toBe("ui");
      expect(instance.stack).toEqual(["main", "javascript", "ui"]);
    });

    it("restores the initial panel and initial stack on reset()", () => {
      instance.destroy();
      instance = new Drilldown(container, { initial: "javascript" });

      instance.back();
      expect(instance.activeId).toBe("main");
      expect(instance.stack).toEqual(["main"]);

      instance.reset();
      expect(instance.activeId).toBe("javascript");
      expect(instance.stack).toEqual(["main", "javascript"]);
    });
  });

  describe("Focus Management", () => {
    beforeEach(() => {
      document.body.innerHTML = createDrilldownMarkup();
      container = document.getElementById("dd");
    });

    it("follows focus priority order on push(): [data-ulu-drilldown-focus] -> [data-ulu-drilldown-back] -> first focusable -> panel", () => {
      instance = new Drilldown(container);

      // Panel with [data-ulu-drilldown-back] (no explicit focus attr)
      document.getElementById("to-js").click();
      expect(document.activeElement).toBe(document.getElementById("js-back"));

      // Panel with [data-ulu-drilldown-focus]
      document.getElementById("to-ui").click();
      expect(document.activeElement).toBe(document.getElementById("ui-focus-target"));

      // Panel with no focusable children -> focuses panel itself with tabindex="-1"
      instance.goTo("scss", { focus: true });
      const scssPanel = container.querySelector("[data-ulu-drilldown-panel=\"scss\"]");
      expect(scssPanel.getAttribute("tabindex")).toBe("-1");
      expect(document.activeElement).toBe(scssPanel);
    });

    it("restores focus to the trigger that pushed the panel on back()", () => {
      instance = new Drilldown(container);
      const toJs = document.getElementById("to-js");
      toJs.focus();
      toJs.click();

      expect(document.activeElement).toBe(document.getElementById("js-back"));

      document.getElementById("js-back").click();
      expect(document.activeElement).toBe(toJs);
    });

    it("restores focus to matching [data-ulu-drilldown-target] when starting contextually and going back", () => {
      instance = new Drilldown(container, { initial: "javascript" });
      document.getElementById("js-back").click();

      expect(instance.activeId).toBe("main");
      expect(document.activeElement).toBe(document.getElementById("to-js"));
    });

    it("does not steal focus on reset({ focus: false })", () => {
      const outsideBtn = document.createElement("button");
      outsideBtn.id = "outside";
      document.body.appendChild(outsideBtn);

      instance = new Drilldown(container, { initial: "javascript" });
      instance.back();
      outsideBtn.focus();
      expect(document.activeElement).toBe(outsideBtn);

      instance.reset({ focus: false });
      expect(instance.activeId).toBe("javascript");
      expect(document.activeElement).toBe(outsideBtn);
    });
  });

  describe("Events", () => {
    it("emits ulu:drilldown:change with expected detail payload", () => {
      document.body.innerHTML = createDrilldownMarkup();
      container = document.getElementById("dd");
      instance = new Drilldown(container);

      const onChange = vi.fn();
      container.addEventListener("ulu:drilldown:change", onChange);

      instance.push("javascript");

      expect(onChange).toHaveBeenCalledTimes(1);
      const detail = onChange.mock.calls[0][0].detail;
      expect(detail.instance).toBe(instance);
      expect(detail.previousId).toBe("main");
      expect(detail.currentId).toBe("javascript");
      expect(detail.direction).toBe("forward");
      expect(detail.stack).toEqual(["main", "javascript"]);
      expect(detail.previousPanel).toBe(container.querySelector("[data-ulu-drilldown-panel=\"main\"]"));
      expect(detail.currentPanel).toBe(container.querySelector("[data-ulu-drilldown-panel=\"javascript\"]"));

      instance.back();
      expect(onChange).toHaveBeenCalledTimes(2);
      expect(onChange.mock.calls[1][0].detail.direction).toBe("backward");
      expect(onChange.mock.calls[1][0].detail.currentId).toBe("main");
    });
  });

  describe("Dialog Integration", () => {
    it("resets silently when ancestor <dialog> dispatches ulu:dialog:close and resetOnDialogClose is true", () => {
      document.body.innerHTML = `
        <button id="page-toggle" type="button">Menu</button>
        <dialog id="nav-dialog" open>
          ${ createDrilldownMarkup() }
        </dialog>
      `;
      const dialog = document.getElementById("nav-dialog");
      const pageToggle = document.getElementById("page-toggle");
      container = document.getElementById("dd");
      instance = new Drilldown(container, { initial: "javascript", resetOnDialogClose: true });

      instance.back();
      expect(instance.activeId).toBe("main");

      pageToggle.focus();
      dialog.dispatchEvent(createUluEvent("dialog:close", { dialog }));

      expect(instance.activeId).toBe("javascript");
      expect(instance.stack).toEqual(["main", "javascript"]);
      expect(document.activeElement).toBe(pageToggle);
    });

    it("does not reset on ulu:dialog:close when resetOnDialogClose is false", () => {
      document.body.innerHTML = `
        <dialog id="nav-dialog" open>
          ${ createDrilldownMarkup() }
        </dialog>
      `;
      const dialog = document.getElementById("nav-dialog");
      container = document.getElementById("dd");
      instance = new Drilldown(container, { initial: "javascript", resetOnDialogClose: false });

      instance.back();
      expect(instance.activeId).toBe("main");

      dialog.dispatchEvent(createUluEvent("dialog:close", { dialog }));
      expect(instance.activeId).toBe("main");
    });
  });

  describe("Cleanup", () => {
    it("removes listeners, clears inert/state attributes, and unregisters instance on destroy()", () => {
      document.body.innerHTML = createDrilldownMarkup();
      container = document.getElementById("dd");
      init();
      instance = initializer.getInstance(container);

      instance.destroy();

      expect(instance.destroyed).toBe(true);
      expect(initializer.hasInstance(container)).toBe(false);
      expect(container.hasAttribute("data-ulu-drilldown-init")).toBe(false);

      const panels = container.querySelectorAll("[data-ulu-drilldown-panel]");
      panels.forEach((panel) => {
        expect(panel.inert).toBe(false);
        expect(panel.hasAttribute("aria-hidden")).toBe(false);
        expect(panel.classList.contains("is-active")).toBe(false);
      });

      // Clicking target after destroy should not mutate state
      document.getElementById("to-js").click();
      expect(panels[1].classList.contains("is-active")).toBe(false);

      instance = null;
    });
  });
});

