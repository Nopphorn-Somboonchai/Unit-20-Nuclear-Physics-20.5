/**
 * @file quark-model.js
 * @description Quarks and antiquarks as building blocks: charge sums in thirds of e, the six
 * composite particles the textbook describes (figures 20.50 and 20.51 and the antinucleons), and the
 * steps of beta-minus decay (figure 20.52). Pure functions, no browser dependencies.
 *
 * A constituent is { flavour: 'u'|'d'|'s'|…, anti: boolean }.
 */

import { getParticle } from './particle-data.js';

/** @returns {number} Charge of one quark or antiquark in thirds of e. */
export function quarkChargeThirds({ flavour, anti = false }) {
  const item = getParticle(flavour);
  if (item.group !== 'quark') throw new RangeError(`"${flavour}" is not a quark`);
  return anti ? -item.chargeThirds : item.chargeThirds;
}

/**
 * Total charge of a set of quarks and antiquarks.
 * @param {readonly { flavour: string, anti?: boolean }[]} constituents
 * @returns {number} In thirds of e.
 */
export function totalCharge(constituents) {
  if (!Array.isArray(constituents) || constituents.length === 0) throw new TypeError('constituents must be a non-empty array');
  // "+ 0" turns a possible -0 into 0.
  return constituents.reduce((sum, item) => sum + quarkChargeThirds(item), 0) + 0;
}

/** Content written in a fixed order, e.g. "u u d", "~u d". */
const signature = (constituents) =>
  constituents.map(({ flavour, anti = false }) => `${anti ? '~' : ''}${flavour}`).sort().join(' ');

const HADRONS = Object.freeze([
  { id: 'proton', nameTh: 'โปรตอน', symbol: 'p', latex: '\\text{p}', content: ['u', 'u', 'd'] },
  { id: 'neutron', nameTh: 'นิวตรอน', symbol: 'n', latex: '\\text{n}', content: ['u', 'd', 'd'] },
  { id: 'antiproton', nameTh: 'แอนติโปรตอน', symbol: 'p̄', latex: '\\bar{\\text{p}}', content: ['~u', '~u', '~d'] },
  { id: 'antineutron', nameTh: 'แอนตินิวตรอน', symbol: 'n̄', latex: '\\bar{\\text{n}}', content: ['~u', '~d', '~d'] },
  { id: 'pion-plus', nameTh: 'ไพออนบวก', symbol: 'π⁺', latex: '\\pi^+', content: ['u', '~d'] },
  { id: 'pion-minus', nameTh: 'ไพออนลบ', symbol: 'π⁻', latex: '\\pi^-', content: ['~u', 'd'] }
].map((item) => Object.freeze({ ...item, content: Object.freeze([...item.content].sort()) })));

/**
 * Name the particle a set of quarks makes, when it is one of the six the textbook describes.
 * @returns {{ id: string, nameTh: string, symbol: string, latex: string } | null} null for any other set.
 */
export function identifyHadron(constituents) {
  totalCharge(constituents); // rejects anything that is not a set of quarks
  const wanted = signature(constituents);
  return HADRONS.find((item) => item.content.join(' ') === wanted) ?? null;
}

/**
 * The steps of beta-minus decay in the Standard Model. Every step lists all particles present
 * with their charge in thirds of e; the total is 0 throughout.
 */
const BETA_STEPS = Object.freeze([
  { id: 'neutron', quarks: ['u', 'd', 'd'], others: [] },
  { id: 'w-emitted', quarks: ['u', 'u', 'd'], others: [{ id: 'W-', chargeThirds: -3 }] },
  { id: 'w-decays', quarks: ['u', 'u', 'd'], others: [{ id: 'e-', chargeThirds: -3 }, { id: 'anti-nu-e', chargeThirds: 0 }] }
].map((step) => Object.freeze({
  ...step, quarks: Object.freeze(step.quarks), others: Object.freeze(step.others.map(Object.freeze))
})));

export const BETA_STEP_COUNT = BETA_STEPS.length;

/**
 * @param {number} index - 0 to BETA_STEP_COUNT - 1.
 * @returns {{ id: string, quarks: readonly string[], others: readonly { id: string, chargeThirds: number }[],
 *             quarkThirds: number, totalThirds: number }}
 * @throws {RangeError}
 */
export function betaDecayStep(index) {
  const step = BETA_STEPS[index];
  if (!step) throw new RangeError(`Beta decay has no step ${String(index)}`);
  const quarkThirds = totalCharge(step.quarks.map((flavour) => ({ flavour })));
  return Object.freeze({ ...step, quarkThirds, totalThirds: step.others.reduce((sum, item) => sum + item.chargeThirds, quarkThirds) });
}

/**
 * The same step seen at the level of a nucleus: one of its neutrons takes part, the others do not.
 * @param {number} index - Step of `betaDecayStep`.
 * @param {{ A: number, Z: number }} parent - The nucleus before the decay.
 * @returns {{ A: number, Z: number, N: number, others: readonly { id: string, chargeThirds: number }[], totalCharge: number }}
 *   `totalCharge` in units of e.
 */
export function nucleusAtBetaStep(index, { A, Z }) {
  const step = betaDecayStep(index);
  const protons = Z + step.quarkThirds / 3;
  return Object.freeze({ A, Z: protons, N: A - protons, others: step.others, totalCharge: Z + step.totalThirds / 3 });
}
