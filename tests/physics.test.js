/**
 * @file physics.test.js
 * @description Tests of the general parts of the Physics Domain: the input guards, the element table
 * and the nuclear-symbol helpers used for the beta-decay equations. The particle data, the quark
 * model, annihilation and PET geometry are tested in particle-data.test.js.
 * Run with: node tests/physics.test.js
 */

import { run, assert, assertThrows } from './helpers/harness.js';
import { ELEMENTS, elementOf } from '../src/physics/element-symbols.js';
import { requireFiniteNumber, requireInteger, requireNonNegative, requirePositive } from '../src/physics/units.js';
import { nuclearSymbolLatex, nucleusLatex, quantityLatex } from '../src/application/nuclide-format.js';
import { ELEMENTARY_CHARGE_C, SPEED_OF_LIGHT } from '../src/shared/constants.js';

await run('Constants and input guards', {
  'the constants are the values of the earlier units'() {
    assert.equal(SPEED_OF_LIGHT, 2.998e8);
    assert.equal(ELEMENTARY_CHARGE_C, 1.602e-19);
  },
  'valid numbers pass through unchanged'() {
    assert.equal(requireFiniteNumber(-1.5, 'x'), -1.5);
    assert.equal(requirePositive(2, 'x'), 2);
    assert.equal(requireNonNegative(0, 'x'), 0);
    assert.equal(requireInteger(-3, 'x'), -3);
  },
  'non-numbers are rejected, never coerced'() {
    for (const guard of [requireFiniteNumber, requirePositive, requireNonNegative, requireInteger]) {
      for (const bad of ['1', null, undefined, NaN, Infinity]) assertThrows(() => guard(bad, 'x'), TypeError, `${guard.name}(${String(bad)})`);
    }
  },
  'values outside the range are rejected'() {
    assertThrows(() => requirePositive(0, 'x'), RangeError);
    assertThrows(() => requireNonNegative(-1, 'x'), RangeError);
    assertThrows(() => requireInteger(1.5, 'x'), TypeError);
  }
});

await run('Elements and nuclear symbols', {
  'elements are unique, in order and frozen; carbon and nitrogen are the pair of the beta-decay example'() {
    const numbers = ELEMENTS.map((element) => element.Z);
    assert.deepEqual(numbers, [...new Set(numbers)].sort((a, b) => a - b));
    assert.ok(Object.isFrozen(ELEMENTS) && ELEMENTS.every(Object.isFrozen));
    assert.deepEqual([elementOf(6).symbol, elementOf(7).symbol], ['C', 'N']);
    assertThrows(() => elementOf(200), RangeError);
  },
  'nuclear symbols put A above and Z below on the left'() {
    assert.equal(nucleusLatex({ A: 14, Z: 6 }), '{}^{14}_{6}\\text{C}');
    assert.equal(nucleusLatex({ A: 14, Z: 7 }), '{}^{14}_{7}\\text{N}');
    assert.equal(nuclearSymbolLatex({ symbol: 'n', A: 1, Z: 0 }), '{}^{1}_{0}\\text{n}');
  },
  'quantities keep their significant figures and unit'() {
    assert.equal(quantityLatex(1.6374e-13, 3, '\\text{J}'), '1.64 \\times 10^{-13}\\ \\text{J}');
    assert.equal(quantityLatex(0.511, 3), '0.511');
  }
});
