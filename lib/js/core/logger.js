/**
 * @module logger
 * @since 0.8.0
 * @description Standardized, leveled logging system for components and utilities.
 */

import { getSetting } from "./settings.js";

/**
 * Standard log levels ordered by severity (lowest to highest)
 * @type {Object}
 */
export const LOG_LEVELS = {
  debug: 0,
  info: 1,
  warn: 2,
  error: 3,
  silent: 4
};

/**
 * Logger class for namespaced, leveled console output
 */
export class Logger {
  /**
   * @param {String} name Module or instance name for prefixes
   * @param {Object} [options]
   * @param {Boolean} [options.debug] Force debug level for this instance
   * @param {String|Number} [options.level] Specific level override for this instance
   * @param {String} [options.prefix="ULU:"] Custom prefix
   */
  constructor(name, options = {}) {
    this.name = name || "Anonymous";
    this.options = options;
  }

  /**
   * Resolves the current effective log level numeric value
   * @returns {Number}
   */
  getLevel() {
    if (this.options.debug || this.options.options?.debug) {
      return LOG_LEVELS.debug;
    }
    if (this.options.level !== undefined) {
      return typeof this.options.level === "number"
        ? this.options.level
        : (LOG_LEVELS[this.options.level] ?? LOG_LEVELS.warn);
    }
    const globalSetting = getSetting("logLevel");
    if (globalSetting !== undefined) {
      return typeof globalSetting === "number"
        ? globalSetting
        : (LOG_LEVELS[globalSetting] ?? LOG_LEVELS.warn);
    }
    return LOG_LEVELS.warn;
  }

  /**
   * Checks whether a message at the given level should be output
   * @param {String} levelName
   * @returns {Boolean}
   */
  shouldLog(levelName) {
    const minLevel = this.getLevel();
    return minLevel !== LOG_LEVELS.silent && (LOG_LEVELS[levelName] ?? 0) >= minLevel;
  }

  /**
   * Formats console prefix string
   * @returns {String}
   */
  formatPrefix() {
    const prefix = this.options.prefix || "ULU:";
    return `${ prefix }${ this.name }:`;
  }

  /**
   * Logs debug level message
   * @param {...*} args
   */
  debug(...args) {
    if (this.shouldLog("debug")) {
      console.log(this.formatPrefix(), ...args);
    }
  }

  /**
   * Logs info level message
   * @param {...*} args
   */
  info(...args) {
    if (this.shouldLog("info")) {
      console.info(this.formatPrefix(), ...args);
    }
  }

  /**
   * Logs warning level message
   * @param {...*} args
   */
  warn(...args) {
    if (this.shouldLog("warn")) {
      console.warn(this.formatPrefix(), ...args);
    }
  }

  /**
   * Logs error level message
   * @param {...*} args
   */
  error(...args) {
    if (this.shouldLog("error")) {
      console.error(this.formatPrefix(), ...args);
    }
  }

  /**
   * Starts a console group if debug level is active
   * @param {String} title
   */
  group(title) {
    if (this.shouldLog("debug")) {
      console.group(`${ this.formatPrefix() } ${ title }`);
    }
  }

  /**
   * Starts a collapsed console group if debug level is active
   * @param {String} title
   */
  groupCollapsed(title) {
    if (this.shouldLog("debug")) {
      console.groupCollapsed(`${ this.formatPrefix() } ${ title }`);
    }
  }

  /**
   * Ends a console group if debug level is active
   */
  groupEnd() {
    if (this.shouldLog("debug")) {
      console.groupEnd();
    }
  }

  /**
   * Outputs a console table if debug level is active
   * @param {*} data
   * @param {Array.<String>} [columns]
   */
  table(data, columns) {
    if (this.shouldLog("debug")) {
      if (columns) {
        console.table(data, columns);
      } else {
        console.table(data);
      }
    }
  }
}

