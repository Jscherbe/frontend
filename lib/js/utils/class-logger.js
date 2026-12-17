/**
 * @module class-logger
 * @since 0.0.1
 * @updated 0.8.0 - Deprecated in favor of core Logger
 * @deprecated Deprecated as of 0.8.0 in favor of `Logger` in `core/logger.js`.
 */

import { Logger } from "../core/logger.js";

/**
 * Global Configuration Object (Legacy)
 */
const config = {
  debug: false,
  warningsAlways: true,
  errorsAlways: true,
  outputContext: false
};

function allow(context) {
  return config.debug && (context?.debug || context?.options?.debug || context == null);
}

function getName(context) {
  return (typeof context === "object" && context?.constructor?.name) || (typeof context === "string" ? context : "ClassLogger");
}

/**
 * Changes to make to configuration
 * @deprecated Use `updateSettings({ logLevel: ... })` instead.
 * @param {Object} changes 
 */
export function set(changes) {
  Object.assign(config, changes);
}

/**
 * Proxy Console.log
 * @deprecated Use `Logger.prototype.debug` instead.
 * @param {Object} context Class instance (optional), will rely on classes (debug) property for output
 * @param  {...any} messages 
 */
export function log(context, ...messages) {
  if (allow(context)) {
    const logger = new Logger(getName(context), { debug: true });
    logger.debug(...messages);
  }
}

/**
 * Proxy Console.warn
 * @deprecated Use `Logger.prototype.warn` instead.
 * @param {Object} context Class instance (optional), will rely on classes (debug) property for output
 * @param  {...any} messages 
 */
export function logWarning(context, ...messages) {
  if (config.warningsAlways || allow(context)) {
    const logger = new Logger(getName(context));
    logger.warn(...messages);
  }
}

/**
 * Proxy Console.error
 * @deprecated Use `Logger.prototype.error` instead.
 * @param {Object} context Class instance (optional), will rely on classes (debug) property for output
 * @param  {...any} messages 
 */
export function logError(context, ...messages) {
  if (config.errorsAlways || allow(context)) {
    const logger = new Logger(getName(context));
    logger.error(...messages);
  }
}
