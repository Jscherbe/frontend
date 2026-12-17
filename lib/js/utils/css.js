/**
 * @module css
 * @since 0.1.0-beta.36
 * @description Helper functions for formatting prefixed CSS custom property names and reading computed custom property values from the DOM.
 */

/**
 * Generates a CSS custom property name with an optional prefix.
 * @param {String} prefix The prefix to apply to the custom property name.
 * @param {String} propertyName The base name of the custom property.
 * @returns {String} The fully formed CSS custom property name (e.g., "--prefix-propertyName" or "--propertyName").
 */
export function getCustomProperty(prefix, propertyName) {
  return prefix ? `--${ prefix }-${ propertyName }` : `--${ propertyName }`;
}