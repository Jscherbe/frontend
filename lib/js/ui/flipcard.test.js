import { describe, it, expect, beforeEach } from "vitest";
import { Flipcard } from "./flipcard.js";

describe("Flipcard", () => {
  let container;
  let front;
  let back;

  beforeEach(() => {
    document.body.innerHTML = `
      <div id="card">
        <div id="card-front">Front</div>
        <div id="card-back">Back</div>
      </div>
    `;

    container = document.getElementById("card");
    front = document.getElementById("card-front");
    back = document.getElementById("card-back");
  });

  it("should initialize accessibility markup and control button", () => {
    const card = new Flipcard(container, front, back);

    expect(card.isOpen).toBe(false);
    expect(container.getAttribute("data-flipcard-state")).toBe("closed");
    expect(back.getAttribute("aria-hidden")).toBe("true");

    const control = card.elements.control;
    expect(control).toBeTruthy();
    expect(control.getAttribute("type")).toBe("button");
    expect(control.getAttribute("aria-expanded")).toBe("false");
    expect(control.getAttribute("aria-controls")).toBe(back.id);
  });

  it("should toggle open/closed state on toggle()", () => {
    const card = new Flipcard(container, front, back);

    card.toggle();
    expect(card.isOpen).toBe(true);
    expect(container.getAttribute("data-flipcard-state")).toBe("open");
    expect(back.getAttribute("aria-hidden")).toBe("false");
    expect(card.elements.control.getAttribute("aria-expanded")).toBe("true");

    card.toggle();
    expect(card.isOpen).toBe(false);
    expect(container.getAttribute("data-flipcard-state")).toBe("closed");
    expect(back.getAttribute("aria-hidden")).toBe("true");
    expect(card.elements.control.getAttribute("aria-expanded")).toBe("false");
  });

  it("should toggle when control button is clicked", () => {
    const card = new Flipcard(container, front, back);

    card.elements.control.click();
    expect(card.isOpen).toBe(true);

    card.elements.control.click();
    expect(card.isOpen).toBe(false);
  });
});

