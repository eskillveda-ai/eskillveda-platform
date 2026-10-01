/**
 * Merges class names cleanly resolving conditional class names.
 * Zero external dependencies.
 * @param  {...any} inputs - Class names or conditional class objects
 * @returns {string} - Merged class names
 */
export function cn(...inputs) {
  return inputs
    .flat(Infinity)
    .filter(Boolean)
    .map(i => (typeof i === 'object' && i !== null ? Object.keys(i).filter(k => i[k]).join(' ') : String(i)))
    .filter(Boolean)
    .join(' ')
    .trim();
}
