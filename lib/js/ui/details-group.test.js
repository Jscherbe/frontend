import { describe, it, expect, beforeEach } from "vitest";
import { setupGroup } from "./details-group.js";

describe("DetailsGroup", () => {
  let container;
  let d1;
  let d2;
  let d3;

  beforeEach(() => {
    document.body.innerHTML = `
      <div id="group">
        <details id="d1"><summary>Summary 1</summary><p>Content 1</p></details>
        <details id="d2"><summary>Summary 2</summary><p>Content 2</p></details>
        <details id="d3"><summary>Summary 3</summary><p>Content 3</p></details>
      </div>
    `;

    container = document.getElementById("group");
    d1 = document.getElementById("d1");
    d2 = document.getElementById("d2");
    d3 = document.getElementById("d3");
  });

  it("should enforce only one open detail at a time by default", () => {
    const instance = setupGroup(container);

    expect(d1.hasAttribute("data-ulu-details-group-child-init")).toBe(true);

    // Open detail 1
    d1.open = true;
    d1.dispatchEvent(new Event("toggle"));
    expect(d1.open).toBe(true);
    expect(d2.open).toBe(false);

    // Open detail 2
    d2.open = true;
    d2.dispatchEvent(new Event("toggle"));
    expect(d2.open).toBe(true);
    expect(d1.open).toBe(false);

    // Open detail 3
    d3.open = true;
    d3.dispatchEvent(new Event("toggle"));
    expect(d3.open).toBe(true);
    expect(d2.open).toBe(false);

    instance.destroy();
  });

  it("should allow multiple open details when onlyOneOpen is false", () => {
    const instance = setupGroup(container, { onlyOneOpen: false });

    d1.open = true;
    d1.dispatchEvent(new Event("toggle"));

    d2.open = true;
    d2.dispatchEvent(new Event("toggle"));

    expect(d1.open).toBe(true);
    expect(d2.open).toBe(true);

    instance.destroy();
  });

  it("should remove child-init attributes on destroy", () => {
    const instance = setupGroup(container);
    instance.destroy();

    expect(d1.hasAttribute("data-ulu-details-group-child-init")).toBe(false);
    expect(d2.hasAttribute("data-ulu-details-group-child-init")).toBe(false);
    expect(d3.hasAttribute("data-ulu-details-group-child-init")).toBe(false);
  });
});

