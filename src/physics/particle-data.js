/**
 * @file particle-data.js
 * @description The 17 elementary particles of the Standard Model as the textbook groups them
 * (figure 20.48), and the composite particles the lesson calculates with. Pure data: zero
 * DOM/Canvas/Storage/KaTeX dependencies.
 *
 *  - Charge is stored as a whole number of thirds of e, so sums of quark charges are exact.
 *  - Masses: S. Navas et al. (Particle Data Group), Review of Particle Physics 2026, Summary Tables
 *    (decision R4-D03). They are rounded measured values. A neutrino has only an upper limit:
 *    `massMeV` is null and `massLimitMeV` holds the limit. `massLabel` is the printed value, with the
 *    figures and the unit of the source.
 *  - `feels` lists the forces a matter particle takes part in (textbook p. 195–196); gravity is not
 *    part of the Standard Model. `carries` is the force a force carrier belongs to.
 */

const PDG = 'Particle Data Group 2026';

export const FORCES = Object.freeze({
  strong: Object.freeze({ id: 'strong', nameTh: 'แรงเข้ม', relativeStrength: 1 }),
  electromagnetic: Object.freeze({ id: 'electromagnetic', nameTh: 'แรงแม่เหล็กไฟฟ้า', relativeStrength: 1e-2 }),
  weak: Object.freeze({ id: 'weak', nameTh: 'แรงอ่อน', relativeStrength: 1e-5 }),
  gravity: Object.freeze({ id: 'gravity', nameTh: 'แรงโน้มถ่วง', relativeStrength: 1e-39 })
});

/** The three groups of the textbook; matter particles have two subgroups. */
export const GROUPS = Object.freeze({
  quark: Object.freeze({ id: 'quark', groupTh: 'อนุภาคสสาร', nameTh: 'ควาร์ก' }),
  lepton: Object.freeze({ id: 'lepton', groupTh: 'อนุภาคสสาร', nameTh: 'เลปตอน' }),
  carrier: Object.freeze({ id: 'carrier', groupTh: 'อนุภาคสื่อแรง', nameTh: 'อนุภาคสื่อแรง' }),
  higgs: Object.freeze({ id: 'higgs', groupTh: 'ฮิกส์โบซอน', nameTh: 'ฮิกส์โบซอน' })
});

const QUARK_FORCES = Object.freeze(['strong', 'electromagnetic', 'weak']);
const CHARGED_LEPTON_FORCES = Object.freeze(['electromagnetic', 'weak']);
const NEUTRINO_FORCES = Object.freeze(['weak']);
const NONE = Object.freeze([]);

const particle = (def) => Object.freeze({ massLimitMeV: null, feels: NONE, carries: null, source: PDG, ...def });
const quark = (id, nameTh, chargeThirds, massMeV, massLabel) =>
  particle({ id, symbol: id, latex: `\\text{${id}}`, nameTh, group: 'quark', chargeThirds, massMeV, massLabel, feels: QUARK_FORCES });
const chargedLepton = (id, symbol, latex, nameTh, massMeV, massLabel) =>
  particle({ id, symbol, latex, nameTh, group: 'lepton', chargeThirds: -3, massMeV, massLabel, feels: CHARGED_LEPTON_FORCES });
const neutrino = (id, symbol, latex, nameTh) =>
  particle({ id, symbol, latex, nameTh, group: 'lepton', chargeThirds: 0, massMeV: null, massLimitMeV: 0.45e-6, massLabel: 'น้อยกว่า 0.45 eV/c²', feels: NEUTRINO_FORCES });

export const ELEMENTARY_PARTICLES = Object.freeze([
  quark('u', 'ควาร์กอัพ', 2, 2.16, '2.16 MeV/c²'),
  quark('d', 'ควาร์กดาวน์', -1, 4.7, '4.70 MeV/c²'),
  quark('c', 'ควาร์กชาร์ม', 2, 1272.9, '1.2729 GeV/c²'),
  quark('s', 'ควาร์กสเตรนจ์', -1, 92.9, '92.9 MeV/c²'),
  quark('t', 'ควาร์กทอป', 2, 172600, '172.60 GeV/c²'),
  quark('b', 'ควาร์กบอททอม', -1, 4186, '4.186 GeV/c²'),
  chargedLepton('e', 'e⁻', '\\text{e}^-', 'อิเล็กตรอน', 0.510999, '0.510999 MeV/c²'),
  chargedLepton('mu', 'μ⁻', '\\mu^-', 'มิวออน', 105.658, '105.658 MeV/c²'),
  chargedLepton('tau', 'τ⁻', '\\tau^-', 'ทาว', 1776.93, '1776.93 MeV/c²'),
  neutrino('nu-e', 'νe', '\\nu_{\\text{e}}', 'อิเล็กตรอนนิวทริโน'),
  neutrino('nu-mu', 'νμ', '\\nu_{\\mu}', 'มิวออนนิวทริโน'),
  neutrino('nu-tau', 'ντ', '\\nu_{\\tau}', 'ทาวนิวทริโน'),
  particle({ id: 'g', symbol: 'g', latex: '\\text{g}', nameTh: 'กลูออน', group: 'carrier', chargeThirds: 0, massMeV: 0, massLabel: '0', carries: 'strong' }),
  particle({ id: 'gamma', symbol: 'γ', latex: '\\gamma', nameTh: 'โฟตอน', group: 'carrier', chargeThirds: 0, massMeV: 0, massLabel: '0', carries: 'electromagnetic' }),
  // The W boson exists with charge +e and -e; the entry describes W+ and `bothSigns` records the pair.
  particle({ id: 'W', symbol: 'W±', latex: '\\text{W}^{\\pm}', nameTh: 'ดับเบิลยูโบซอน', group: 'carrier', chargeThirds: 3, bothSigns: true, massMeV: 80362.5, massLabel: '80.3625 GeV/c²', carries: 'weak' }),
  particle({ id: 'Z', symbol: 'Z⁰', latex: '\\text{Z}^0', nameTh: 'ซีโบซอน', group: 'carrier', chargeThirds: 0, massMeV: 91187.9, massLabel: '91.1879 GeV/c²', carries: 'weak' }),
  particle({ id: 'H', symbol: 'H', latex: '\\text{H}', nameTh: 'ฮิกส์โบซอน', group: 'higgs', chargeThirds: 0, massMeV: 125130, massLabel: '125.13 GeV/c²' })
]);

/** Composite particles used in the calculations. */
export const COMPOSITE_PARTICLES = Object.freeze([
  particle({ id: 'proton', symbol: 'p', latex: '\\text{p}', nameTh: 'โปรตอน', group: 'composite', chargeThirds: 3, massMeV: 938.272, massLabel: '938.272 MeV/c²' }),
  particle({ id: 'neutron', symbol: 'n', latex: '\\text{n}', nameTh: 'นิวตรอน', group: 'composite', chargeThirds: 0, massMeV: 939.565, massLabel: '939.565 MeV/c²' }),
  particle({ id: 'pion', symbol: 'π±', latex: '\\pi^{\\pm}', nameTh: 'ไพออนที่มีประจุ', group: 'composite', chargeThirds: 3, bothSigns: true, massMeV: 139.57, massLabel: '139.570 MeV/c²' })
]);

const BY_ID = new Map([...ELEMENTARY_PARTICLES, ...COMPOSITE_PARTICLES].map((item) => [item.id, item]));

/**
 * @param {string} id
 * @throws {RangeError} For an unknown id.
 */
export function getParticle(id) {
  const item = BY_ID.get(id);
  if (!item) throw new RangeError(`Unknown particle: "${String(id)}"`);
  return item;
}

/**
 * Mass of a particle in MeV/c².
 * @throws {RangeError} When only an upper limit is known (neutrinos).
 */
export function massOf(id) {
  const { massMeV } = getParticle(id);
  if (massMeV === null) throw new RangeError(`The mass of "${id}" is not measured; only an upper limit is known`);
  return massMeV;
}
