import { describe, it, expect } from "vitest";
import { dataAttributeToDatasetKey, resolveClasses } from "./dom.js";

describe("DOM Utilities", () => {
  describe("dataAttributeToDatasetKey", () => {
    it("should convert dashed data attributes to camelCase dataset keys", () => {
      expect(dataAttributeToDatasetKey("data-ulu-dialog")).toBe("uluDialog");
      expect(dataAttributeToDatasetKey("data-ulu-theme-toggle-state")).toBe("uluThemeToggleState");
      expect(dataAttributeToDatasetKey("data-foo-bar")).toBe("fooBar");
    });
  });

  describe("resolveClasses", () => {
    it("should split space-separated class string into array", () => {
      expect(resolveClasses("btn btn-primary active")).toEqual(["btn", "btn-primary", "active"]);
    });

    it("should ignore redundant whitespace", () => {
      expect(resolveClasses("  btn   btn--large  ")).toEqual(["btn", "btn--large"]);
    });

    it("should return the array directly if already an array", () => {
      expect(resolveClasses(["a", "b", "c"])).toEqual(["a", "b", "c"]);
    });

    it("should return empty array for falsy values", () => {
      expect(resolveClasses("")).toEqual([]);
      expect(resolveClasses(null)).toEqual([]);
      expect(resolveClasses(undefined)).toEqual([]);
    });

    it("should return empty array for invalid types", () => {
      expect(resolveClasses(123)).toEqual([]);
      expect(resolveClasses({})).toEqual([]);
    });
  });
});

