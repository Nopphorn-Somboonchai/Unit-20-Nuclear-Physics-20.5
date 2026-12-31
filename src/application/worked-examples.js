/**
 * @file worked-examples.js
 * @description Application Service for the worked examples of section 20.5. A builder calls the
 * Physics Domain and returns structured, render-ready data. No DOM, Canvas, storage or
 * rendering-engine code lives here (Architecture-Enforcement.md): every result shown to the learner
 * is computed from `src/physics/`, never hard-coded.
 *
 * Provenance
 *   - annihilation-electron, annihilation-proton = end-of-chapter problem 38 a and b, p. 217
 *   - de-broglie = written for this site, from end-of-chapter question 26
 *   - muon-mass = written for this site, from the note on mass units, p. 194
 *
 * A builder returns { titleTh, problemTh, given: latex[], steps: { labelTh, latex }[],
 * answer: { latex, … }, notes: { kind: 'info' | 'warning', textTh }[] }.
 */

import { ELEMENTARY_CHARGE_C, PLANCK_CONSTANT, SPEED_OF_LIGHT } from '../shared/constants.js';
import { annihilationEnergyMeV, deBroglieWavelength, joulesFromMeV, massKgFromMeV } from '../physics/annihilation.js';
import { getParticle, massOf } from '../physics/particle-data.js';
import { formatSignificant } from '../utils/format.js';
import { quantityLatex } from './nuclide-format.js';

const EV_LATEX = `1\\ \\text{eV} = ${quantityLatex(ELEMENTARY_CHARGE_C, 4, '\\text{J}')}`;

/** Both parts of problem 38: E = 2mc² in MeV, then in joules. */
function annihilationSteps(id, massDecimals, energyDecimals) {
  const mass = massOf(id);
  const energyMeV = annihilationEnergyMeV(id);
  const energyJ = joulesFromMeV(energyMeV);
  const energyText = energyMeV.toFixed(energyDecimals);
  return {
    given: [`m_{${getParticle(id).latex}} = ${mass.toFixed(massDecimals)}\\ \\text{MeV}/c^2`, EV_LATEX],
    steps: [
      { labelTh: 'มวลรวมของอนุภาคกับปฏิอนุภาคเปลี่ยนเป็นพลังงาน', latex: 'E = 2mc^2' },
      { labelTh: 'แทนค่ามวล', latex: `E = 2(${mass.toFixed(massDecimals)}\\ \\text{MeV}/c^2)c^2 = ${energyText}\\ \\text{MeV}` },
      { labelTh: 'เปลี่ยนหน่วยเป็นจูล', latex: `E = (${energyText} \\times 10^{6})(${quantityLatex(ELEMENTARY_CHARGE_C, 4)}\\ \\text{J}) = ${quantityLatex(energyJ, 4, '\\text{J}')}` }
    ],
    answer: { energyMeV, energyJ, latex: `E \\approx ${energyText}\\ \\text{MeV} = ${quantityLatex(energyJ, 3, '\\text{J}')}` }
  };
}

function buildElectron() {
  const data = annihilationSteps('e', 3, 3);
  const photon = annihilationEnergyMeV('e') / 2;
  return {
    titleTh: 'การประลัยของอิเล็กตรอนกับโพซิตรอน',
    problemTh: 'จงหาพลังงานที่เกิดจากการประลัยของอิเล็กตรอนกับโพซิตรอน โดยไม่พิจารณาพลังงานจลน์เริ่มต้น',
    ...data,
    notes: [
      { kind: 'info', textTh: `โฟตอนสองตัวเคลื่อนที่ในทิศตรงข้ามกันและมีพลังงานเท่ากัน ตัวละ ${photon.toFixed(3)} MeV` },
      { kind: 'info', textTh: 'คู่มือครูใช้มวล 9.1 × 10⁻³¹ กิโลกรัม และ c = 3.0 × 10⁸ เมตรต่อวินาที ได้ 1.6 × 10⁻¹³ จูล หรือ 1 MeV ซึ่งเป็นค่าเดียวกันที่ปัดเศษแล้ว' }
    ]
  };
}

function buildProton() {
  const data = annihilationSteps('proton', 3, 1);
  return {
    titleTh: 'การประลัยของโปรตอนกับแอนติโปรตอน',
    problemTh: 'จงหาพลังงานรวมที่เกิดจากการประลัยของโปรตอนกับแอนติโปรตอน โดยไม่พิจารณาพลังงานจลน์เริ่มต้น',
    ...data,
    notes: [
      { kind: 'warning', textTh: 'คู่มือครูได้ 1878 MeV (3.0 × 10⁻¹⁰ จูล หรือ 1.9 GeV) เพราะปัดเศษมวลและค่าคงที่ เว็บนี้ใช้มวลของ Particle Data Group' },
      { kind: 'info', textTh: 'ค่านี้เป็นพลังงานรวมของทุกอย่างที่เกิดขึ้น การประลัยคู่นี้มักให้ไพออนหลายอนุภาค ไม่ได้มีแต่โฟตอน' }
    ]
  };
}

function buildDeBroglie() {
  const momentum = 3e-18;
  const protonSize = 1e-15;
  const wavelength = deBroglieWavelength(momentum);
  return {
    titleTh: 'ความยาวคลื่นของอิเล็กตรอนพลังงานสูง',
    problemTh: 'อิเล็กตรอนในเครื่องเร่งอนุภาคมีโมเมนตัม 3.00 × 10⁻¹⁸ กิโลกรัมเมตรต่อวินาที มีความยาวคลื่นเดอบรอยล์เท่าใด',
    given: [`p = ${quantityLatex(momentum, 3, '\\text{kg}\\cdot\\text{m/s}')}`, `h = ${quantityLatex(PLANCK_CONSTANT, 4, '\\text{J}\\cdot\\text{s}')}`],
    steps: [
      { labelTh: 'สมการความยาวคลื่นเดอบรอยล์', latex: '\\lambda = \\dfrac{h}{p}' },
      { labelTh: 'แทนค่า', latex: `\\lambda = \\dfrac{${quantityLatex(PLANCK_CONSTANT, 4)}}{${quantityLatex(momentum, 3)}} = ${quantityLatex(wavelength, 3, '\\text{m}')}` }
    ],
    answer: { wavelength, latex: `\\lambda \\approx ${quantityLatex(wavelength, 3, '\\text{m}')}` },
    notes: [{ kind: 'info', textTh: `ความยาวคลื่นนี้สั้นกว่าขนาดของโปรตอน (ระดับ ${formatSignificant(protonSize, 1)} เมตร) อิเล็กตรอนจึงใช้ศึกษาสิ่งที่อยู่ภายในโปรตอนได้` }]
  };
}

function buildMuonMass() {
  const massMeV = massOf('mu');
  const energyJ = joulesFromMeV(massMeV);
  const massKg = massKgFromMeV(massMeV);
  return {
    titleTh: 'มวลของมิวออนในหน่วยกิโลกรัม',
    problemTh: `มิวออนมีมวล ${massMeV} MeV/c² คิดเป็นกี่กิโลกรัม`,
    given: [`mc^2 = ${massMeV}\\ \\text{MeV}`, `c = ${quantityLatex(SPEED_OF_LIGHT, 4, '\\text{m/s}')}`, EV_LATEX],
    steps: [
      { labelTh: 'เปลี่ยนพลังงานเป็นจูล', latex: `mc^2 = (${massMeV} \\times 10^{6})(${quantityLatex(ELEMENTARY_CHARGE_C, 4)}\\ \\text{J}) = ${quantityLatex(energyJ, 4, '\\text{J}')}` },
      { labelTh: 'หารด้วยอัตราเร็วแสงยกกำลังสอง', latex: `m = \\dfrac{${quantityLatex(energyJ, 4)}}{(${quantityLatex(SPEED_OF_LIGHT, 4)})^2} = ${quantityLatex(massKg, 4, '\\text{kg}')}` }
    ],
    answer: { massKg, latex: `m \\approx ${quantityLatex(massKg, 3, '\\text{kg}')}` },
    notes: [{ kind: 'info', textTh: `มวลของมิวออนเป็นประมาณ ${Math.round(massMeV / massOf('e'))} เท่าของอิเล็กตรอน` }]
  };
}

/** In the order of the lesson. */
const BUILDERS = Object.freeze({
  'annihilation-electron': buildElectron,
  'annihilation-proton': buildProton,
  'de-broglie': buildDeBroglie,
  'muon-mass': buildMuonMass
});

export const WORKED_EXAMPLE_IDS = Object.freeze(Object.keys(BUILDERS));

/** @throws {RangeError} For an unknown id. */
export function buildWorkedExample(id) {
  if (!Object.hasOwn(BUILDERS, id)) throw new RangeError(`Unknown worked example: "${String(id)}"`);
  return BUILDERS[id]();
}
