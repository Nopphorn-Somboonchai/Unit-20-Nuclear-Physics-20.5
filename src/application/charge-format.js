/**
 * @file charge-format.js
 * @description Writes an electric charge that is stored in thirds of e, as plain text and as LaTeX.
 * Pure string functions: no DOM and no physics formulas.
 */

const MINUS = '−';

/** @returns {string} e.g. "+2/3 e", "−1/3 e", "+e", "0". */
export function chargeText(thirds) {
  if (thirds === 0) return '0';
  const sign = thirds > 0 ? '+' : MINUS;
  const size = Math.abs(thirds);
  if (size % 3 === 0) return `${sign}${size === 3 ? '' : size / 3}e`;
  return `${sign}${size}/3 e`;
}

/** @returns {string} The same charge as LaTeX, always with its sign unless it is 0. */
export function chargeLatex(thirds) {
  if (thirds === 0) return '0';
  const sign = thirds > 0 ? '+' : '-';
  const size = Math.abs(thirds);
  if (size % 3 === 0) return `${sign}${size === 3 ? '' : size / 3}e`;
  return `${sign}\\tfrac{${size}}{3}e`;
}
