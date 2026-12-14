import { describe, it, expect, beforeEach, afterEach } from "vitest";
import { BreakpointManager } from "./breakpoints.js";
import { getDefaultSettings, updateSetting, updateSettings } from "../core/settings.js";

describe("BreakpointManager", () => {
  beforeEach(() => {
    updateSettings(getDefaultSettings());
    BreakpointManager.instances = [];
    document.documentElement.style.cssText = "";
  });

  afterEach(() => {
    updateSettings(getDefaultSettings());
    BreakpointManager.instances = [];
    document.documentElement.style.cssText = "";
  });

  it("should fall back to default order when customPropertyOrder is not set in CSS", () => {
    document.documentElement.style.setProperty("--breakpoint", "medium");

    const bm = new BreakpointManager();

    expect(bm.order).toEqual(["none", "small", "medium", "large"]);
    expect(bm.active).toBe("medium");
    expect(bm.activeIndex).toBe(2);
  });

  it("should read breakpoint order from CSS customPropertyOrder when order is not passed", () => {
    document.documentElement.style.setProperty("--breakpoint-order", "none, xs, sm, md, lg, xl");
    document.documentElement.style.setProperty("--breakpoint", "md");

    const bm = new BreakpointManager();

    expect(bm.order).toEqual(["none", "xs", "sm", "md", "lg", "xl"]);
    expect(bm.active).toBe("md");
    expect(bm.activeIndex).toBe(3);
    expect(bm.at("sm").directions.min.active).toBe(true);
    expect(bm.at("lg").directions.max.active).toBe(true);
    expect(bm.at("md").directions.only.active).toBe(true);
  });

  it("should trim whitespace around names in customPropertyOrder", () => {
    document.documentElement.style.setProperty("--breakpoint-order", "  none ,  mobile , tablet , desktop  ");
    document.documentElement.style.setProperty("--breakpoint", "tablet");

    const bm = new BreakpointManager();

    expect(bm.order).toEqual(["none", "mobile", "tablet", "desktop"]);
    expect(bm.active).toBe("tablet");
    expect(bm.activeIndex).toBe(2);
  });

  it("should prefer explicitly passed order over CSS customPropertyOrder", () => {
    document.documentElement.style.setProperty("--breakpoint-order", "none, xs, sm, md, lg");
    document.documentElement.style.setProperty("--breakpoint", "custom-lg");

    const bm = new BreakpointManager({
      order: ["none", "custom-sm", "custom-lg"]
    });

    expect(bm.order).toEqual(["none", "custom-sm", "custom-lg"]);
    expect(bm.active).toBe("custom-lg");
    expect(bm.activeIndex).toBe(2);
  });

  it("should respect cssvarPrefix setting for customPropertyOrder", () => {
    updateSetting("cssvarPrefix", "site");
    document.documentElement.style.setProperty("--site-breakpoint-order", "none, compact, regular, wide");
    document.documentElement.style.setProperty("--site-breakpoint", "wide");

    const bm = new BreakpointManager();

    expect(bm.order).toEqual(["none", "compact", "regular", "wide"]);
    expect(bm.active).toBe("wide");
    expect(bm.activeIndex).toBe(3);
  });

  it("should allow overriding customPropertyOrder name in config", () => {
    document.documentElement.style.setProperty("--custom-bp-order", "base, narrow, wide");
    document.documentElement.style.setProperty("--breakpoint", "narrow");

    const bm = new BreakpointManager({
      customPropertyOrder: "--custom-bp-order"
    });

    expect(bm.order).toEqual(["base", "narrow", "wide"]);
    expect(bm.active).toBe("narrow");
    expect(bm.activeIndex).toBe(1);
  });

  it("should fall back to default order when customPropertyOrder is disabled", () => {
    document.documentElement.style.setProperty("--breakpoint-order", "none, xs, sm, md, lg");
    document.documentElement.style.setProperty("--breakpoint", "small");

    const bm = new BreakpointManager({
      customPropertyOrder: false
    });

    expect(bm.order).toEqual(["none", "small", "medium", "large"]);
    expect(bm.active).toBe("small");
    expect(bm.activeIndex).toBe(1);
  });
});
