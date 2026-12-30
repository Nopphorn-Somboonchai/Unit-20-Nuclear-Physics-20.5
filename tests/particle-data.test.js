/**
 * @file particle-data.test.js
 * @description Tests of the 17 elementary particles, the quark model, the annihilation energies and the
 * PET geometry. The expected values are written out here (textbook, PDG 2026 or calculated by hand),
 * not taken from the modules under test.
 * Run with: node tests/particle-data.test.js
 */

import { run, assert, assertClose, assertThrows } from './helpers/harness.js';
import { COMPOSITE_PARTICLES, ELEMENTARY_PARTICLES, FORCES, GROUPS, getParticle, massOf } from '../src/physics/particle-data.js';
import { BETA_STEP_COUNT, betaDecayStep, identifyHadron, quarkChargeThirds, totalCharge } from '../src/physics/quark-model.js';
import {
  annihilationEnergyMeV, deBroglieWavelength, joulesFromMeV, massKgFromMeV, mevFromJoules, pairsForEnergy
} from '../src/physics/annihilation.js';
import { distance, distanceToLine, photonPair } from '../src/physics/pet-geometry.js';

/** "u u ~d" → constituents. */
const set = (text) => text.split(' ').map((item) => ({ flavour: item.replace('~', ''), anti: item.startsWith('~') }));

/** PDG 2026 masses in MeV/c², copied from the approved plan, and charges in thirds of e from the textbook. */
const EXPECTED = {
  u: [2, 2.16], d: [-1, 4.7], c: [2, 1272.9], s: [-1, 92.9], t: [2, 172600], b: [-1, 4186],
  e: [-3, 0.510999], mu: [-3, 105.658], tau: [-3, 1776.93],
  'nu-e': [0, null], 'nu-mu': [0, null], 'nu-tau': [0, null],
  g: [0, 0], gamma: [0, 0], W: [3, 80362.5], Z: [0, 91187.9], H: [0, 125130]
};

await run('Particle data — the Standard Model of figure 20.48', {
  'there are 17 particles: 6 quarks, 6 leptons, 4 force carriers and the Higgs boson'() {
    const count = (group) => ELEMENTARY_PARTICLES.filter((item) => item.group === group).length;
    assert.deepEqual([count('quark'), count('lepton'), count('carrier'), count('higgs')], [6, 6, 4, 1]);
    assert.equal(new Set(ELEMENTARY_PARTICLES.map((item) => item.id)).size, 17);
    assert.deepEqual(Object.keys(GROUPS), ['quark', 'lepton', 'carrier', 'higgs']);
  },
  'charges and masses are the textbook charges and the PDG 2026 masses'() {
    for (const item of ELEMENTARY_PARTICLES) assert.deepEqual([item.chargeThirds, item.massMeV], EXPECTED[item.id], item.id);
    assert.deepEqual(COMPOSITE_PARTICLES.map((item) => [item.id, item.massMeV]), [['proton', 938.272], ['neutron', 939.565], ['pion', 139.57]]);
  },
  'the printed mass is the stored mass'() {
    const unit = { eV: 1e-6, MeV: 1, GeV: 1000 };
    for (const item of [...ELEMENTARY_PARTICLES, ...COMPOSITE_PARTICLES]) {
      if (item.massMeV === 0) { assert.equal(item.massLabel, '0'); continue; }
      const [, limit, number, name] = item.massLabel.match(/^(น้อยกว่า )?([\d.]+) (eV|MeV|GeV)\/c²$/);
      assertClose(Number(number) * unit[name], item.massMeV ?? item.massLimitMeV, 1e-9, item.id);
      assert.equal(Boolean(limit), item.massMeV === null, item.id);
    }
  },
  'a neutrino has an upper limit of 0.45 eV/c² and no mass value'() {
    for (const id of ['nu-e', 'nu-mu', 'nu-tau']) {
      assertClose(getParticle(id).massLimitMeV, 0.45e-6);
      assertThrows(() => massOf(id), RangeError);
    }
    assert.ok(ELEMENTARY_PARTICLES.filter((item) => item.massLimitMeV !== null).length === 3);
  },
  'forces: quarks feel the strong force, neutrinos only the weak one, and each carrier has its force'() {
    for (const item of ELEMENTARY_PARTICLES) {
      if (item.group === 'quark') assert.deepEqual([...item.feels], ['strong', 'electromagnetic', 'weak']);
      if (item.group === 'lepton') assert.deepEqual([...item.feels], item.chargeThirds === 0 ? ['weak'] : ['electromagnetic', 'weak']);
    }
    assert.deepEqual(['g', 'gamma', 'W', 'Z'].map((id) => getParticle(id).carries), ['strong', 'electromagnetic', 'weak', 'weak']);
    assert.deepEqual(Object.values(FORCES).map((force) => force.relativeStrength), [1, 1e-2, 1e-5, 1e-39]);
  },
  'every entry is frozen and names its source; unknown ids are refused'() {
    for (const item of [...ELEMENTARY_PARTICLES, ...COMPOSITE_PARTICLES]) assert.ok(Object.isFrozen(item) && item.source.length > 5, item.id);
    assertThrows(() => getParticle('graviton'), RangeError);
  }
});

await run('Quark model', {
  'charges of the six particles of the textbook'() {
    const cases = { 'u u d': 3, 'u d d': 0, '~u ~u ~d': -3, '~u ~d ~d': 0, 'u ~d': 3, '~u d': -3 };
    for (const [content, thirds] of Object.entries(cases)) assert.equal(totalCharge(set(content)), thirds, content);
    assert.ok(Object.is(totalCharge(set('~u ~d ~d')), 0), 'zero, not minus zero');
  },
  'names are given to those six only, in any order'() {
    const names = { 'd u u': 'proton', 'd u d': 'neutron', '~d ~u ~u': 'antiproton', '~d ~d ~u': 'antineutron', '~d u': 'pion-plus', 'd ~u': 'pion-minus' };
    for (const [content, id] of Object.entries(names)) assert.equal(identifyHadron(set(content)).id, id, content);
    for (const content of ['u u u', 'd d d', 'u d s', 'u ~u', 'd ~d', 's ~u', 'u u']) assert.equal(identifyHadron(set(content)), null, content);
  },
  'anything that is not a quark is refused'() {
    assertThrows(() => quarkChargeThirds({ flavour: 'e' }), RangeError);
    assertThrows(() => totalCharge([]), TypeError);
    assertThrows(() => identifyHadron([{ flavour: 'x' }]), RangeError);
  },
  'beta decay: one d becomes u, W- then becomes an electron and an antineutrino, and the charge stays 0'() {
    const steps = Array.from({ length: BETA_STEP_COUNT }, (_, i) => betaDecayStep(i));
    assert.deepEqual(steps.map((step) => step.quarks.join('')), ['udd', 'uud', 'uud']);
    assert.deepEqual(steps.map((step) => step.others.map((item) => item.id).join('+')), ['', 'W-', 'e-+anti-nu-e']);
    assert.deepEqual(steps.map((step) => step.totalThirds), [0, 0, 0]);
    assert.deepEqual(steps.map((step) => step.quarkThirds), [0, 3, 3]);
    // d → u + W-:  -1/3 = +2/3 - 1
    assert.equal(quarkChargeThirds({ flavour: 'd' }), quarkChargeThirds({ flavour: 'u' }) - 3);
    assertThrows(() => betaDecayStep(3), RangeError);
    assertThrows(() => betaDecayStep(-1), RangeError);
  }
});

await run('Annihilation, masses in kilograms and the de Broglie wavelength', {
  'problem 38 a: an electron and a positron give 1.022 MeV = 1.637 × 10⁻¹³ J, 0.511 MeV per photon'() {
    assertClose(annihilationEnergyMeV('e'), 1.021998, 1e-6);
    assertClose(joulesFromMeV(annihilationEnergyMeV('e')), 1.637e-13, 1e-3);
    assertClose(joulesFromMeV(annihilationEnergyMeV('e') / 2), 8.186e-14, 1e-3);
  },
  'problem 38 b: a proton and an antiproton give 1876.5 MeV = 3.006 × 10⁻¹⁰ J'() {
    assertClose(annihilationEnergyMeV('proton'), 1876.544, 1e-6);
    assertClose(joulesFromMeV(annihilationEnergyMeV('proton')), 3.006e-10, 1e-3);
  },
  'the answers of the teacher manual lie within the accepted ±3%'() {
    for (const [ours, manual] of [[annihilationEnergyMeV('e'), 1], [joulesFromMeV(annihilationEnergyMeV('e')), 1.6e-13],
      [annihilationEnergyMeV('proton'), 1878], [joulesFromMeV(annihilationEnergyMeV('proton')), 3.0e-10]]) assertClose(manual, ours, 0.03);
  },
  'masses in kilograms and mass ratios'() {
    assertClose(massKgFromMeV(massOf('e')), 9.109e-31, 1e-3);
    assertClose(massKgFromMeV(massOf('mu')), 1.883e-28, 1e-3);
    assertClose(massKgFromMeV(massOf('pion')), 2.488e-28, 1e-3);
    assertClose(massKgFromMeV(massOf('proton')), 1.672e-27, 1e-3);
    assert.equal(Math.round(massOf('mu') / massOf('e')), 207);
    assert.equal(Math.round(massOf('pion') / massOf('e')), 273);
  },
  'number of pairs and unit conversion are the inverse of the energy'() {
    assertClose(pairsForEnergy('e', 1.637e-13), 1, 1e-3);
    assertClose(pairsForEnergy('e', 1), 6.107e12, 1e-3);
    assertClose(mevFromJoules(1.602e-13), 1);
    assertThrows(() => pairsForEnergy('e', 0), RangeError);
    assertThrows(() => pairsForEnergy('nu-e', 1), RangeError);
  },
  'de Broglie: 1.0 × 10⁻¹⁸ kg·m/s gives 6.626 × 10⁻¹⁶ m, and ten times the momentum a tenth of the wavelength'() {
    assertClose(deBroglieWavelength(1e-18), 6.626e-16);
    assertClose(deBroglieWavelength(1e-17), 6.626e-17);
    assertThrows(() => deBroglieWavelength(0), RangeError);
  }
});

await run('PET geometry', {
  'both photons reach the ring, on opposite sides, and their line passes through the source'() {
    for (const source of [{ x: 0, y: 0 }, { x: 0.4, y: -0.3 }, { x: -0.7, y: 0.1 }]) {
      for (let k = 0; k < 24; k += 1) {
        const line = photonPair(source, (k * Math.PI) / 12);
        for (const end of [line.a, line.b]) assertClose(Math.hypot(end.x, end.y), 1, 1e-12);
        assert.ok(distanceToLine(source, line) < 1e-12);
        assertClose(distance(line.a, source) + distance(source, line.b), distance(line.a, line.b), 1e-12, 'the source lies between them');
      }
    }
  },
  'from the centre the photons travel one radius each'() {
    const { a, b } = photonPair({ x: 0, y: 0 }, 0);
    assertClose(a.x, 1);
    assertClose(b.x, -1);
  },
  'a source on or outside the ring, or a missing angle, is refused'() {
    assertThrows(() => photonPair({ x: 1, y: 0 }, 0), RangeError);
    assertThrows(() => photonPair({ x: 0, y: 0 }, NaN), TypeError);
    assertThrows(() => photonPair(null, 0), TypeError);
  }
});
