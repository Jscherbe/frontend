import { describe, it, expect, vi } from "vitest";
import {
  getUluEventName,
  getCoreEventName,
  createUluEvent,
  dispatchCoreEvent
} from "./events.js";

describe("Events", () => {
  it("should format event names with ulu: prefix", () => {
    expect(getUluEventName("test")).toBe("ulu:test");
    expect(getUluEventName("collapsible:change")).toBe("ulu:collapsible:change");
  });

  it("should return namespaced event name for valid core events", () => {
    expect(getCoreEventName("pageModified")).toBe("ulu:pageModified");
    expect(getCoreEventName("pageResized")).toBe("ulu:pageResized");
    expect(getCoreEventName("beforePrint")).toBe("ulu:beforePrint");
    expect(getCoreEventName("afterPrint")).toBe("ulu:afterPrint");
  });

  it("should return null for invalid core events", () => {
    expect(getCoreEventName("invalidCoreEvent")).toBeNull();
  });

  it("should create a CustomEvent with detail and default bubbling", () => {
    const payload = { active: true, id: 123 };
    const event = createUluEvent("toggle", payload);

    expect(event).toBeInstanceOf(CustomEvent);
    expect(event.type).toBe("ulu:toggle");
    expect(event.detail).toEqual(payload);
    expect(event.bubbles).toBe(true);
  });

  it("should allow overriding CustomEvent options", () => {
    const event = createUluEvent("silent", null, { bubbles: false });
    expect(event.bubbles).toBe(false);
  });

  it("should dispatch core event on specified context", () => {
    const element = document.createElement("div");
    const listener = vi.fn();

    element.addEventListener("ulu:pageModified", listener);
    dispatchCoreEvent("pageModified", element);

    expect(listener).toHaveBeenCalledTimes(1);
    const receivedEvent = listener.mock.calls[0][0];
    expect(receivedEvent.type).toBe("ulu:pageModified");
  });
});

