import { describe, it, expect, beforeEach } from "vitest";
import {
  getSettings,
  getDefaultSettings,
  updateSettings,
  getSetting,
  updateSetting,
  wrapSettingString
} from "./settings.js";

describe("Settings", () => {
  beforeEach(() => {
    updateSettings(getDefaultSettings());
  });

  it("should return default settings", () => {
    const defaults = getDefaultSettings();
    expect(defaults.logLevel).toBe("warn");
    expect(defaults.cssvarPrefix).toBe("");
    expect(defaults.iconClassClose).toContain("css-icon--close");
  });

  it("should update multiple settings at once with updateSettings", () => {
    updateSettings({
      cssvarPrefix: "custom",
      logLevel: "debug"
    });
    expect(getSetting("cssvarPrefix")).toBe("custom");
    expect(getSetting("logLevel")).toBe("debug");
  });

  it("should update a single setting with updateSetting", () => {
    updateSetting("cssvarPrefix", "site");
    expect(getSetting("cssvarPrefix")).toBe("site");
  });

  it("should return a clone of settings from getSettings", () => {
    const s1 = getSettings();
    s1.cssvarPrefix = "tampered";
    expect(getSetting("cssvarPrefix")).not.toBe("tampered");
  });

  it("should return undefined for non-existent settings", () => {
    expect(getSetting("nonExistentKey")).toBeUndefined();
  });

  it("should dynamically resolve wrapped setting strings", () => {
    updateSetting("cssvarPrefix", "app");
    const wrapped = wrapSettingString("cssvarPrefix");
    expect(`${ wrapped }`).toBe("app");

    updateSetting("cssvarPrefix", "new-app");
    expect(`${ wrapped }`).toBe("new-app");
  });

  it("should support transform functions in wrapSettingString", () => {
    updateSetting("cssvarPrefix", "theme");
    const wrapped = wrapSettingString("cssvarPrefix", val => `prefix-${ val }`);
    expect(wrapped.toString()).toBe("prefix-theme");
  });
});

