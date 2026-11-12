import { describe, it, expect, vi, beforeEach } from "vitest";
import { setupProxy } from "./proxy-click.js";

describe("ProxyClick", () => {
  let card;
  let sourceLink;
  let innerButton;

  beforeEach(() => {
    document.body.innerHTML = `
      <div id="card" data-ulu-proxy-click>
        <h3>Card Title</h3>
        <p>Card description text</p>
        <button id="card-inner-btn">Action Button</button>
        <a id="card-source-link" href="#details" data-ulu-proxy-click-source>Read More</a>
      </div>
    `;

    card = document.getElementById("card");
    sourceLink = document.getElementById("card-source-link");
    innerButton = document.getElementById("card-inner-btn");
  });

  it("should proxy click from container to source element", () => {
    const clickSpy = vi.spyOn(sourceLink, "click").mockImplementation(() => {});
    setupProxy(card);

    expect(card.style.cursor).toBe("pointer");

    // Fast click (mousedown + mouseup under 250ms)
    const downEvent = new MouseEvent("mousedown", { bubbles: true });
    Object.defineProperty(downEvent, "timeStamp", { value: 100 });
    card.dispatchEvent(downEvent);

    const upEvent = new MouseEvent("mouseup", { bubbles: true });
    Object.defineProperty(upEvent, "timeStamp", { value: 150 });
    card.dispatchEvent(upEvent);

    expect(clickSpy).toHaveBeenCalledTimes(1);
  });

  it("should not proxy click when clicking interactive elements within container", () => {
    const clickSpy = vi.spyOn(sourceLink, "click").mockImplementation(() => {});
    setupProxy(card);

    // Click directly on innerButton (excluded by default)
    const downEvent = new MouseEvent("mousedown", { bubbles: true });
    Object.defineProperty(downEvent, "timeStamp", { value: 100 });
    innerButton.dispatchEvent(downEvent);

    const upEvent = new MouseEvent("mouseup", { bubbles: true });
    Object.defineProperty(upEvent, "timeStamp", { value: 150 });
    innerButton.dispatchEvent(upEvent);

    expect(clickSpy).not.toHaveBeenCalled();
  });

  it("should not proxy click if mouse press duration exceeds mousedownDurationPrevent (e.g. text selection drag)", () => {
    const clickSpy = vi.spyOn(sourceLink, "click").mockImplementation(() => {});
    setupProxy(card, { mousedownDurationPrevent: 250 });

    // Click taking 400ms (> 250ms limit)
    const downEvent = new MouseEvent("mousedown", { bubbles: true });
    Object.defineProperty(downEvent, "timeStamp", { value: 100 });
    card.dispatchEvent(downEvent);

    const upEvent = new MouseEvent("mouseup", { bubbles: true });
    Object.defineProperty(upEvent, "timeStamp", { value: 500 });
    card.dispatchEvent(upEvent);

    expect(clickSpy).not.toHaveBeenCalled();
  });
});

