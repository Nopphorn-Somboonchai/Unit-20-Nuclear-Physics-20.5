/**
 * @file nuclide-format.js
 * @description Presentation helpers of the application services: nuclear symbols and quantities as
 * LaTeX source. Pure string functions: no DOM, Canvas, storage or rendering engine, and no physics
 * formulas (Architecture-Enforcement.md).
 */

import { elementOf } from '../physics/element-symbols.js';
import { formatLatexSignificant } from '../utils/format.js';

/** @returns {string} Nuclear symbol as LaTeX, A above and Z below on the left. */
export const nuclearSymbolLatex = ({ symbol, Z, A, excited = false }) =>
  `{}^{${A}}_{${Z}}\\text{${symbol}}${excited ? '^{*}' : ''}`;

/** @returns {string} The symbol of the nucleus (A, Z), with the element symbol of the textbook. */
export const nucleusLatex = ({ A, Z }, { excited = false } = {}) =>
  nuclearSymbolLatex({ symbol: elementOf(Z).symbol, Z, A, excited });

/** @returns {string} A value with `figures` significant figures and a unit, as LaTeX. */
export const quantityLatex = (value, figures, unitLatex = '') =>
  `${formatLatexSignificant(value, figures)}${unitLatex ? `\\ ${unitLatex}` : ''}`;
