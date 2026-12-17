/**
 * @module id
 * @since 0.0.1
 * @description Unique DOM ID generator (`newId` and `ensureId`) used by interactive UI components to wire ARIA relationships (`aria-controls`, `aria-labelledby`, `aria-describedby`).
 */

let idCount = 0;

/**
 * Create new uid
 */
export function newId() {
  return `ulu-uid-${ ++idCount }`;
}

/**
 * Sets an ID if element doesn't have one vie newUid
 * @param {Node} element Element to make sure has an id
 */
export function ensureId(element) {
  if (!element.id) {
    element.id = newId();
  }
}