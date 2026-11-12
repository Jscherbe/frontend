import { describe, it, expect } from "vitest";
import { newId, ensureId } from "./id.js";

describe("ID Utilities", () => {
  it("should generate sequential unique IDs", () => {
    const id1 = newId();
    const id2 = newId();
    expect(id1).toMatch(/^ulu-uid-\d+$/);
    expect(id2).toMatch(/^ulu-uid-\d+$/);
    expect(id1).not.toBe(id2);
  });

  it("should set an ID if the element has none", () => {
    const el = document.createElement("div");
    expect(el.id).toBe("");

    ensureId(el);
    expect(el.id).toMatch(/^ulu-uid-\d+$/);
  });

  it("should preserve an existing ID on an element", () => {
    const el = document.createElement("div");
    el.id = "custom-id-123";

    ensureId(el);
    expect(el.id).toBe("custom-id-123");
  });
});

