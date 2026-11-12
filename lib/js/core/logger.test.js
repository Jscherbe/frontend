import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { Logger, LOG_LEVELS } from "./logger.js";
import { updateSetting } from "./settings.js";

describe("Logger", () => {
  let consoleLogSpy;
  let consoleInfoSpy;
  let consoleWarnSpy;
  let consoleErrorSpy;

  beforeEach(() => {
    consoleLogSpy = vi.spyOn(console, "log").mockImplementation(() => {});
    consoleInfoSpy = vi.spyOn(console, "info").mockImplementation(() => {});
    consoleWarnSpy = vi.spyOn(console, "warn").mockImplementation(() => {});
    consoleErrorSpy = vi.spyOn(console, "error").mockImplementation(() => {});
    updateSetting("logLevel", "warn");
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it("should have correct LOG_LEVELS hierarchy", () => {
    expect(LOG_LEVELS.debug).toBeLessThan(LOG_LEVELS.info);
    expect(LOG_LEVELS.info).toBeLessThan(LOG_LEVELS.warn);
    expect(LOG_LEVELS.warn).toBeLessThan(LOG_LEVELS.error);
    expect(LOG_LEVELS.error).toBeLessThan(LOG_LEVELS.silent);
  });

  it("should format prefix correctly with default and custom prefix", () => {
    const loggerDefault = new Logger("MyModule");
    expect(loggerDefault.formatPrefix()).toBe("ULU:MyModule:");

    const loggerCustom = new Logger("CustomModule", { prefix: "APP:" });
    expect(loggerCustom.formatPrefix()).toBe("APP:CustomModule:");
  });

  it("should use 'Anonymous' when no name is provided", () => {
    const logger = new Logger();
    expect(logger.name).toBe("Anonymous");
    expect(logger.formatPrefix()).toBe("ULU:Anonymous:");
  });

  it("should respect instance level overrides", () => {
    const loggerWarn = new Logger("Test", { level: "warn" });
    expect(loggerWarn.shouldLog("debug")).toBe(false);
    expect(loggerWarn.shouldLog("info")).toBe(false);
    expect(loggerWarn.shouldLog("warn")).toBe(true);
    expect(loggerWarn.shouldLog("error")).toBe(true);

    const loggerDebug = new Logger("Test", { level: "debug" });
    expect(loggerDebug.shouldLog("debug")).toBe(true);
    expect(loggerDebug.shouldLog("info")).toBe(true);

    const loggerSilent = new Logger("Test", { level: "silent" });
    expect(loggerSilent.shouldLog("error")).toBe(false);
  });

  it("should enable debug level when options.debug is true", () => {
    const logger = new Logger("Test", { debug: true });
    expect(logger.getLevel()).toBe(LOG_LEVELS.debug);
    expect(logger.shouldLog("debug")).toBe(true);
  });

  it("should enable debug level when nested options.options.debug is true", () => {
    const logger = new Logger("Test", { options: { debug: true } });
    expect(logger.getLevel()).toBe(LOG_LEVELS.debug);
    expect(logger.shouldLog("debug")).toBe(true);
  });

  it("should fall back to global settings logLevel", () => {
    updateSetting("logLevel", "info");
    const logger = new Logger("Test");
    expect(logger.getLevel()).toBe(LOG_LEVELS.info);
    expect(logger.shouldLog("info")).toBe(true);
    expect(logger.shouldLog("debug")).toBe(false);
  });

  it("should output to console according to log level", () => {
    const logger = new Logger("Test", { level: "info" });

    logger.debug("debug message");
    expect(consoleLogSpy).not.toHaveBeenCalled();

    logger.info("info message");
    expect(consoleInfoSpy).toHaveBeenCalledWith("ULU:Test:", "info message");

    logger.warn("warn message");
    expect(consoleWarnSpy).toHaveBeenCalledWith("ULU:Test:", "warn message");

    logger.error("error message");
    expect(consoleErrorSpy).toHaveBeenCalledWith("ULU:Test:", "error message");
  });

  it("should manage console groups only when debug is active", () => {
    const groupSpy = vi.spyOn(console, "group").mockImplementation(() => {});
    const groupEndSpy = vi.spyOn(console, "groupEnd").mockImplementation(() => {});

    const quietLogger = new Logger("Quiet", { level: "warn" });
    quietLogger.group("Quiet Group");
    quietLogger.groupEnd();
    expect(groupSpy).not.toHaveBeenCalled();
    expect(groupEndSpy).not.toHaveBeenCalled();

    const debugLogger = new Logger("Debug", { level: "debug" });
    debugLogger.group("Debug Group");
    expect(groupSpy).toHaveBeenCalledWith("ULU:Debug: Debug Group");
    debugLogger.groupEnd();
    expect(groupEndSpy).toHaveBeenCalled();
  });
});

