import { describe, it, expect } from "vitest";
import { getCustomProperty } from "./css.js";

describe("CSS Utilities", () => {
  it("should generate CSS custom property name with prefix", () => {
    expect(getCustomProperty("ulu", "color-primary")).toBe("--ulu-color-primary");
    expect(getCustomProperty("site", "header-height")).toBe("--site-header-height");
  });
});

