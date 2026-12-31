/**
 * @file assessment-bank.js
 * @description Question bank and question generator of Unit 20.5: the 20 practice questions (PRA01)
 * and the questions the 5-question practice exam (EXAM01) is drawn from. Application layer: no DOM,
 * Canvas, storage or KaTeX code (Architecture-Enforcement.md). Every numeric answer, every worked
 * solution and every calculated number printed in a question comes from `src/physics/` and the
 * shared constants. There is no table of final answers (Dynamic-Quiz-System-Rules.md, "No Static
 * Hardcoded Answers").
 *
 * The bank has 10 concept, 5 calculation and 5 application questions (decision R4-D02).
 *
 * Two modes
 * ---------
 *   standard  the fixed values of the sources, options in the authored order.
 *   random    the numbers are drawn for one attempt from the student number R and an attempt
 *             seed B: for the k-th parameter with allowed values g[0..N-1],
 *                 index = (floor(u·N) + R·s_k) mod N,   u = seeded uniform(0,1) from B and the question id,
 *             s_k = 1, 2, 3, 5 for k = 0, 1, 2, 3. Multiple-choice options are shuffled with the same seed.
 *             Particle masses are measured values and never change: another quantity changes instead.
 *             The grids leave out the source's own answer, and the generator rejects any candidate
 *             that would accept it: the source answer is never accepted in random mode.
 *   Both are reproducible: the same (mode, R, B) always builds the same paper, so the displayed
 *   question, the answer check and the worked solution can never disagree.
 *
 * Safety constraints are checked per question. If a candidate fails, generation retries with a new
 * derived seed up to `maxGenerationRetries` times and then throws `QuestionGenerationError`; a question
 * is never shown half-generated and a generation failure is never scored as a wrong answer.
 *
 * Checking
 * --------
 *   Numeric answers use ±3% (APP_CONFIG.numericAnswerTolerance); a template may set its own
 *   `tolerance`, and 0 means that every digit must be right. Multiple choice is exact. Every numeric
 *   question says how many figures to give; its unit is printed next to the answer box. The checker
 *   needs a positive expected value, so a question whose answer is zero or negative (such as the total
 *   charge of quarks) must be multiple choice.
 */

import { APP_CONFIG, ASSESSMENT_SETTINGS } from '../shared/config.js';
import { ELEMENTARY_CHARGE_C, PLANCK_CONSTANT, SPEED_OF_LIGHT } from '../shared/constants.js';
import { annihilationEnergyMeV, deBroglieWavelength, joulesFromMeV, massKgFromMeV, pairsForEnergy } from '../physics/annihilation.js';
import { FORCES, getParticle, massOf } from '../physics/particle-data.js';
import { formatSignificant } from '../utils/format.js';
import { isWithinRelativeTolerance } from '../utils/numeric-answer.js';
import { createSeededRandom, hashSeed, randomIndex, seededShuffle } from '../utils/seeded-random.js';
import { quantityLatex } from './nuclide-format.js';

/** The three categories of the practice bank, in display order. */
export const QUESTION_CATEGORIES = Object.freeze([
  Object.freeze({ id: 'concept', shortTh: 'แนวคิด', titleTh: 'หมวด 1 · แนวคิดเรื่องอนุภาคมูลฐานและแบบจำลองมาตรฐาน' }),
  Object.freeze({ id: 'calculation', shortTh: 'การคำนวณ', titleTh: 'หมวด 2 · การคำนวณพลังงาน มวล และความยาวคลื่นของอนุภาค' }),
  Object.freeze({ id: 'application', shortTh: 'การประยุกต์', titleTh: 'หมวด 3 · การประยุกต์และการวิเคราะห์' })
]);

/** Which lesson part a question belongs to. */
export const PART_LABELS = Object.freeze({ A: 'PART A', B: 'PART B', C: 'PART C', D: 'PART D', E: 'PART E' });

/** Thrown when no safe parameter set could be generated (never counted as a wrong answer). */
export class QuestionGenerationError extends Error {
  /**
   * @param {string} templateId
   * @param {number} retries - Regenerations that were tried after the first candidate.
   */
  constructor(templateId, retries) {
    super(`Question ${templateId} could not be generated safely after ${retries} retries`);
    this.name = 'QuestionGenerationError';
    this.templateId = templateId;
    this.retries = retries;
    this.code = 'GENERATION_FAILED';
    this.messageTh = 'ไม่สามารถสร้างโจทย์ข้อนี้ได้อย่างปลอดภัย โปรดแจ้งครูผู้สอนหรือเริ่มใหม่อีกครั้ง';
  }
}

// ---------------------------------------------------------------------------------------------
// Template definitions
// ---------------------------------------------------------------------------------------------

/**
 * Multiple-choice template. `options` are listed in the standard order; their ids stay with the
 * option content when random mode shuffles the display order.
 */
function choiceTemplate(def) {
  return Object.freeze({ type: 'choice', kind: 'concept', ...def });
}

/**
 * Numeric template. `grid` lists the allowed values of each random parameter. `tolerance: 0` marks a
 * whole number that must be exactly right; without it the default ±3% applies.
 */
function numericTemplate(def) {
  return Object.freeze({ type: 'numeric', kind: 'calculation', check: () => true, ...def });
}

const BOOK = 'หนังสือเรียน สสวท. ฟิสิกส์ เล่ม 6';

/** Provenance of a numeric question: its source, and what random mode changes. */
const provenance = (sourceTh, changeTh, book = BOOK) => ({ mode }) => (mode === 'standard'
  ? `${book} · ${sourceTh}`
  : `ดัดแปลงจาก${book} · ${sourceTh} โดย${changeTh}`);

const MANUAL = 'คู่มือครู สสวท. ฟิสิกส์ เล่ม 6';
const math = (latex) => `\\(${latex}\\)`;
const TEN = (value, figures = 3) => quantityLatex(value, figures);
const THREE_FIGURES = 'ตอบเป็นเลขนัยสำคัญ 3 ตัว';
const EV_GIVEN = math(`1\\ \\text{eV} = ${TEN(ELEMENTARY_CHARGE_C, 4)}\\ \\text{J}`);

/** The mass as the source prints it, e.g. "80.3625\ \text{GeV}/c^2". */
const massLatex = (id) => getParticle(id).massLabel.replace(/^([\d.]+) (\w+)\/c²$/, '$1\\ \\text{$2}/c^2');
/** The mass in MeV with the figures of the source, e.g. "139.570". */
const massMeVText = (id) => (/^([\d.]+) MeV/.exec(getParticle(id).massLabel) ?? [null, String(massOf(id))])[1];
/** "อิเล็กตรอนกับโพซิตรอน" and so on: a particle with its antiparticle. */
const PAIR_TH = Object.freeze({
  e: 'อิเล็กตรอนกับโพซิตรอน', proton: 'โปรตอนกับแอนติโปรตอน', mu: 'มิวออนกับปฏิอนุภาคของมิวออน', tau: 'ทาวกับปฏิอนุภาคของทาว', pion: 'ไพออนบวกกับไพออนลบ'
});
/** Subscripts of the forces in the worked solution of A5. */
const FORCE_LETTER = Object.freeze({ strong: 'เข้ม', electromagnetic: 'แม่เหล็กไฟฟ้า', weak: 'อ่อน', gravity: 'โน้มถ่วง' });
/** Names inside a sentence. */
const nameOf = (id) => (id === 'pion' ? 'ไพออนบวก' : getParticle(id).nameTh);

/**
 * The questions in practice order: 10 concept, 5 calculation, 5 application (decision R4-D02).
 * N3, N4, N5, A4 and A5 were written for this site from the content of the textbook. Their numbers and
 * particles are not the ones of a worked example or of the muon and pion table in the lesson.
 */
const TEMPLATES = Object.freeze([
  // ============================== Category 1 — concept ==============================
  choiceTemplate({
    id: 'C1', category: 'concept', part: 'A',
    provenanceTh: `PART A และ PART C · ดัดแปลงจาก${BOOK} คำถามท้ายบทที่ 20 ข้อ 27`,
    stemTh: 'ข้อใดเป็นอนุภาคมูลฐานทั้งหมด',
    options: [
      { id: 'a', textTh: 'โปรตอน และดับเบิลยูโบซอน' },
      { id: 'b', textTh: 'อิเล็กตรอน และไพออน' },
      { id: 'c', textTh: 'อิเล็กตรอน และดับเบิลยูโบซอน' },
      { id: 'd', textTh: 'ดิวเทอรอน และอิเล็กตรอนนิวทริโน' }
    ],
    correctOptionId: 'c',
    explanationTh:
      'อิเล็กตรอน (อนุภาคบีตาลบ) เป็นเลปตอน และดับเบิลยูโบซอนเป็นอนุภาคสื่อแรง ทั้งสองเป็นอนุภาคมูลฐาน ส่วนโปรตอนและไพออนประกอบด้วยควาร์ก และดิวเทอรอนประกอบด้วยโปรตอนกับนิวตรอน'
  }),
  choiceTemplate({
    id: 'C2', category: 'concept', part: 'A',
    provenanceTh: `PART A · ${BOOK} คำถามตรวจสอบความเข้าใจ 20.5 ข้อ 2`,
    stemTh: 'หลักฐานใดยืนยันการค้นพบโพซิตรอนของแอนเดอร์สัน',
    options: [
      { id: 'a', textTh: 'รอยทางเป็นแนวโค้งในห้องหมอกที่มีสนามแม่เหล็ก' },
      { id: 'b', textTh: 'สัญญาณจากถังน้ำผสมแคดเมียมคลอไรด์ใกล้เครื่องปฏิกรณ์นิวเคลียร์' },
      { id: 'c', textTh: 'การเบนของอิเล็กตรอนพลังงานสูงเมื่อชนกับโปรตอน' },
      { id: 'd', textTh: 'รอยทางบนแผ่นฟิล์มที่รับรังสีคอสมิก' }
    ],
    correctOptionId: 'a',
    explanationTh:
      'แอนเดอร์สันวิเคราะห์ภาพรอยทางที่โค้งในสนามแม่เหล็กของห้องหมอก พบว่าอนุภาคเหมือนอิเล็กตรอนแต่มีประจุบวก ส่วนสัญญาณจากถังน้ำเป็นหลักฐานของนิวทริโน การเบนของอิเล็กตรอนเป็นหลักฐานของควาร์ก และรอยทางบนแผ่นฟิล์มเป็นหลักฐานของไพออน'
  }),
  choiceTemplate({
    id: 'C3', category: 'concept', part: 'B',
    provenanceTh: `PART B · ${BOOK} คำถามตรวจสอบความเข้าใจ 20.5 ข้อ 3`,
    stemTh: 'เพราะเหตุใดเพาลีจึงเสนอว่ามีนิวทริโน',
    options: [
      { id: 'a', textTh: 'ประจุไฟฟ้าก่อนและหลังการสลายให้บีตาไม่เท่ากัน' },
      { id: 'b', textTh: 'พลังงานส่วนหนึ่งในการสลายให้บีตาหายไป' },
      { id: 'c', textTh: 'โปรตอนในนิวเคลียสผลักกันแต่ไม่แยกออกจากกัน' },
      { id: 'd', textTh: 'อิเล็กตรอนที่ชนโปรตอนบางตัวเบนออกจากแนวเดิม' }
    ],
    correctOptionId: 'b',
    explanationTh:
      'พลังงานก่อนและหลังการสลายให้บีตาไม่เท่ากัน เพาลีจึงเสนอว่ามีอนุภาคที่ไม่มีประจุนำพลังงานส่วนที่หายไปออกไป ส่วนประจุไฟฟ้ารวมเท่ากันอยู่แล้ว อนุภาคนี้จึงต้องเป็นกลางทางไฟฟ้า'
  }),
  choiceTemplate({
    id: 'C4', category: 'concept', part: 'C',
    provenanceTh: `PART C · ${BOOK} คำถามตรวจสอบความเข้าใจ 20.5 ข้อ 4`,
    stemTh: 'แบบจำลองมาตรฐานแบ่งอนุภาคมูลฐานออกเป็นกลุ่มใดบ้าง',
    options: [
      { id: 'a', textTh: 'โปรตอน นิวตรอน อิเล็กตรอน และโฟตอน' },
      { id: 'b', textTh: 'ควาร์ก มีซอน นิวคลีออน และฮิกส์โบซอน' },
      { id: 'c', textTh: 'อนุภาคสสาร อนุภาคปฏิสสาร และสสารมืด' },
      { id: 'd', textTh: 'อนุภาคสสาร อนุภาคสื่อแรง และฮิกส์โบซอน' }
    ],
    correctOptionId: 'd',
    explanationTh:
      'แบ่งเป็น 3 กลุ่ม คือ อนุภาคสสาร (ควาร์กและเลปตอน) อนุภาคสื่อแรง (กลูออน โฟตอน ดับเบิลยูโบซอน ซีโบซอน) และฮิกส์โบซอน ส่วนโปรตอน นิวตรอน และมีซอนเป็นอนุภาคประกอบ และแบบจำลองนี้ยังอธิบายสสารมืดไม่ได้'
  }),
  choiceTemplate({
    id: 'C5', category: 'concept', part: 'C',
    provenanceTh: `PART C และ PART D · ดัดแปลงจาก${BOOK} คำถามท้ายบทที่ 20 ข้อ 30`,
    stemTh: 'ข้อใดจับคู่อันตรกิริยากับอนุภาคสื่อแรงได้ถูกต้อง',
    options: [
      { id: 'a', textTh: 'การยึดเหนี่ยวกันของควาร์กในไพออน – โฟตอน' },
      { id: 'b', textTh: 'การผลักกันระหว่างอนุภาคแอลฟากับนิวเคลียส – กลูออน' },
      { id: 'c', textTh: 'การเปลี่ยนชนิดของควาร์กในการสลายให้บีตาลบ – ดับเบิลยูโบซอนลบ' },
      { id: 'd', textTh: 'การยึดเหนี่ยวกันระหว่างนิวคลีออนในนิวเคลียส – ดับเบิลยูโบซอนลบ' }
    ],
    correctOptionId: 'c',
    explanationTh:
      'การเปลี่ยนชนิดของควาร์กเป็นผลของแรงอ่อนซึ่งมีดับเบิลยูโบซอนเป็นสื่อ ส่วนควาร์กในไพออนยึดกันด้วยกลูออน การผลักกันระหว่างอนุภาคแอลฟากับนิวเคลียสเป็นแรงแม่เหล็กไฟฟ้าที่มีโฟตอนเป็นสื่อ และนิวคลีออนยึดกันโดยมีมีซอนเป็นสื่อ'
  }),
  choiceTemplate({
    id: 'C6', category: 'concept', part: 'D',
    provenanceTh: `PART D · ${BOOK} คำถามตรวจสอบความเข้าใจ 20.5 ข้อ 6 · เชื่อมกับ SIM02`,
    stemTh: 'ในการสลายให้บีตาลบ ควาร์กในนิวตรอนเปลี่ยนแปลงอย่างไร',
    options: [
      { id: 'a', textTh: 'ควาร์กดาวน์ 1 ตัวเปลี่ยนเป็นควาร์กอัพ แล้วปล่อยดับเบิลยูโบซอนลบ' },
      { id: 'b', textTh: 'ควาร์กอัพ 1 ตัวเปลี่ยนเป็นควาร์กดาวน์ แล้วปล่อยดับเบิลยูโบซอนบวก' },
      { id: 'c', textTh: 'ควาร์กดาวน์ 1 ตัวแตกออกเป็นอิเล็กตรอนกับกลูออนโดยไม่ใช้แรงอ่อน' },
      { id: 'd', textTh: 'ควาร์กทั้ง 3 ตัวคงเดิม แต่นิวตรอนปล่อยอิเล็กตรอนที่อยู่ภายในออกมา' }
    ],
    correctOptionId: 'a',
    explanationTh:
      `${math('\\text{d} \\rightarrow \\text{u} + \\text{W}^-')} นิวตรอน (udd) จึงกลายเป็นโปรตอน (uud) จากนั้นดับเบิลยูโบซอนลบสลายเป็นอิเล็กตรอนและอิเล็กตรอนแอนตินิวทริโน ในนิวตรอนไม่มีอิเล็กตรอนอยู่ก่อน`
  }),
  choiceTemplate({
    id: 'C7', category: 'concept', part: 'D',
    provenanceTh: `PART D · ${BOOK} คำถามท้ายบทที่ 20 ข้อ 28 และ${MANUAL} หัวข้อ 20.5 ความเข้าใจคลาดเคลื่อน`,
    stemTh: 'ข้อใดกล่าวถึงแรงนิวเคลียร์ได้ถูกต้อง',
    options: [
      { id: 'a', textTh: 'เป็นแรงพื้นฐาน เพราะเป็นแรงเดียวกับแรงเข้ม' },
      { id: 'b', textTh: 'เป็นแรงพื้นฐาน เพราะมีมีซอนเป็นอนุภาคสื่อแรง' },
      { id: 'c', textTh: 'ไม่เป็นแรงพื้นฐาน เพราะเป็นผลของแรงโน้มถ่วงระหว่างนิวคลีออน' },
      { id: 'd', textTh: 'ไม่เป็นแรงพื้นฐาน เพราะเป็นผลข้างเคียงของแรงเข้มระหว่างควาร์ก' }
    ],
    correctOptionId: 'd',
    explanationTh:
      'แรงนิวเคลียร์เป็นแรงระหว่างนิวคลีออนซึ่งไม่ใช่อนุภาคมูลฐาน และเป็นผลข้างเคียงของแรงเข้มที่ยึดเหนี่ยวควาร์กภายในนิวคลีออน แรงเข้มกับแรงนิวเคลียร์จึงเป็นคนละแรงกัน'
  }),
  choiceTemplate({
    id: 'C8', category: 'concept', part: 'D',
    provenanceTh: `PART D · สร้างจากเนื้อหา${BOOK} หน้า 195 และ 198 · เชื่อมกับ SIM01`,
    stemTh: 'อนุภาคที่ประกอบด้วยแอนติควาร์กอัพ 2 ตัว และแอนติควาร์กดาวน์ 1 ตัว มีประจุรวมเท่าใด',
    options: [
      { id: 'a', textTh: '+1/3 e' },
      { id: 'b', textTh: '−e' },
      { id: 'c', textTh: '0' },
      { id: 'd', textTh: '+e' }
    ],
    correctOptionId: 'b',
    explanationTh:
      `แอนติควาร์กมีประจุตรงข้ามกับควาร์ก ประจุรวมจึงเท่ากับ ${math('-\\tfrac{2}{3}e - \\tfrac{2}{3}e + \\tfrac{1}{3}e = -e')} อนุภาคนี้คือแอนติโปรตอน`
  }),
  choiceTemplate({
    id: 'C9', category: 'concept', part: 'C',
    provenanceTh: `PART C · ${BOOK} หน้า 195–196 และ${MANUAL} หัวข้อ 20.5 ความเข้าใจคลาดเคลื่อน`,
    stemTh: 'ข้อใดเรียงแรงพื้นฐานจากความแรงมากไปน้อยได้ถูกต้อง',
    options: [
      { id: 'a', textTh: 'แรงโน้มถ่วง แรงเข้ม แรงแม่เหล็กไฟฟ้า แรงอ่อน' },
      { id: 'b', textTh: 'แรงเข้ม แรงอ่อน แรงแม่เหล็กไฟฟ้า แรงโน้มถ่วง' },
      { id: 'c', textTh: 'แรงเข้ม แรงแม่เหล็กไฟฟ้า แรงอ่อน แรงโน้มถ่วง' },
      { id: 'd', textTh: 'แรงแม่เหล็กไฟฟ้า แรงเข้ม แรงโน้มถ่วง แรงอ่อน' }
    ],
    correctOptionId: 'c',
    explanationTh:
      `ถ้าให้แรงเข้มมีความแรงเป็น 1 แรงแม่เหล็กไฟฟ้ามีค่าประมาณ ${math('10^{-2}')} แรงอ่อนประมาณ ${math('10^{-5}')} และแรงโน้มถ่วงประมาณ ${math('10^{-39}')}`
  }),
  choiceTemplate({
    id: 'C10', category: 'concept', part: 'B',
    provenanceTh: `PART B · สร้างจากเนื้อหา${BOOK} หน้า 192`,
    stemTh: 'การทดลองใดแสดงว่าโปรตอนและนิวตรอนมีองค์ประกอบภายใน',
    options: [
      { id: 'a', textTh: 'ยิงอนุภาคแอลฟาไปชนแผ่นทองคำบาง แล้วดูการเบนของอนุภาคแอลฟา' },
      { id: 'b', textTh: 'เร่งอิเล็กตรอนพลังงานสูงไปชนโปรตอนและนิวตรอน แล้วดูการเบน' },
      { id: 'c', textTh: 'บันทึกรอยทางของรังสีคอสมิกบนแผ่นฟิล์ม แล้วพบไพออน' },
      { id: 'd', textTh: 'เร่งโปรตอนให้ชนกันที่แอลเอชซี แล้วพบฮิกส์โบซอน' }
    ],
    correctOptionId: 'b',
    explanationTh:
      'พ.ศ. 2512 คณะนักฟิสิกส์ใช้เครื่องเร่งเชิงเส้นเร่งอิเล็กตรอนไปชนโปรตอนและนิวตรอน รูปแบบการเบนแสดงว่าภายในมีอนุภาคที่เล็กกว่า 3 อนุภาค ส่วนการยิงอนุภาคแอลฟาใส่แผ่นทองคำของรัทเทอร์ฟอร์ดแสดงว่าอะตอมมีนิวเคลียส'
  }),

  // ============================== Category 2 — calculation ==============================
  numericTemplate({
    id: 'N1', category: 'calculation', part: 'A',
    standard: Object.freeze({ pairs: 1 }),
    grid: Object.freeze({ pairs: [2, 3, 4, 5, 6, 8, 10] }),
    provenanceTh: provenance('ปัญหาท้ายบทที่ 20 ข้อ 38 ก', 'เปลี่ยนจำนวนคู่'),
    unitLabel: 'จูล (J)',
    build: ({ pairs }) => {
      const pairMeV = annihilationEnergyMeV('e');
      const energy = joulesFromMeV(pairs * pairMeV);
      const total = (pairs * pairMeV).toFixed(3);
      return {
        stemTh:
          `อิเล็กตรอนกับโพซิตรอน ${pairs} คู่เกิดการประลัยทั้งหมด ได้พลังงานรวมกี่จูล โดยไม่พิจารณาพลังงานจลน์เริ่มต้น ` +
          `กำหนดมวลของอิเล็กตรอน ${math('0.511\\ \\text{MeV}/c^2')} และ ${EV_GIVEN} (${THREE_FIGURES})`,
        expected: energy,
        solution: {
          given: ['m = 0.511\\ \\text{MeV}/c^2', `N = ${pairs}`],
          steps: [
            { labelTh: 'พลังงานจากการประลัย 1 คู่', latex: `E_1 = 2mc^2 = 2(0.511\\ \\text{MeV}) = ${pairMeV.toFixed(3)}\\ \\text{MeV}` },
            { labelTh: 'พลังงานรวม แล้วเปลี่ยนหน่วยเป็นจูล', latex: `E = NE_1 = (${total} \\times 10^{6})(${TEN(ELEMENTARY_CHARGE_C, 4)}\\ \\text{J}) = ${TEN(energy)}\\ \\text{J}` }
          ],
          answerLatex: `E = ${TEN(energy)}\\ \\text{J}`,
          notes: pairs === 1 ? [{ kind: 'info', textTh: 'คู่มือครูใช้ค่าที่ปัดเศษแล้ว ได้ 1.6 × 10⁻¹³ จูล ซึ่งอยู่ในช่วงที่ยอมรับ' }] : []
        }
      };
    }
  }),
  numericTemplate({
    id: 'N2', category: 'calculation', part: 'A',
    standard: Object.freeze({ particle: 'proton', pairs: 1 }),
    grid: Object.freeze({ particle: ['mu', 'pion', 'tau'], pairs: [1, 2, 3, 4, 5] }),
    provenanceTh: provenance('ปัญหาท้ายบทที่ 20 ข้อ 38 ข', 'เปลี่ยนชนิดของอนุภาคและจำนวนคู่'),
    unitLabel: 'MeV',
    build: ({ particle, pairs }) => {
      const mass = massMeVText(particle);
      const energy = pairs * annihilationEnergyMeV(particle);
      const pairStep = `E_1 = 2mc^2 = 2(${mass}\\ \\text{MeV}) = ${TEN(energy / pairs, 5)}\\ \\text{MeV}`;
      return {
        stemTh:
          `${PAIR_TH[particle]} ${pairs} คู่เกิดการประลัยทั้งหมด ได้พลังงานรวมของทุกอย่างที่เกิดขึ้นกี่เมกะอิเล็กตรอนโวลต์ โดยไม่พิจารณาพลังงานจลน์เริ่มต้น ` +
          `กำหนดมวลของ${nameOf(particle)} ${math(massLatex(particle))} (${THREE_FIGURES})`,
        expected: energy,
        solution: {
          given: [`m = ${massLatex(particle)}`, `N = ${pairs}`],
          steps: [
            { labelTh: 'พลังงานจากการประลัย 1 คู่', latex: pairStep },
            { labelTh: 'พลังงานรวม', latex: `E = NE_1 = ${pairs}(${TEN(energy / pairs, 5)}\\ \\text{MeV}) = ${TEN(energy)}\\ \\text{MeV}` }
          ],
          answerLatex: `E = ${TEN(energy)}\\ \\text{MeV}`,
          notes: particle === 'proton'
            ? [{ kind: 'info', textTh: 'คู่มือครูได้ 1878 MeV เพราะปัดเศษมวล ค่านี้อยู่ในช่วงที่ยอมรับ การประลัยคู่นี้มักให้ไพออนหลายอนุภาคด้วย' }]
            : []
        }
      };
    }
  }),
  numericTemplate({
    id: 'N3', category: 'calculation', part: 'A',
    standard: Object.freeze({ energy: 1e-3 }),
    grid: Object.freeze({ energy: [2e-3, 3e-3, 4e-3, 5e-3, 6e-3, 8e-3] }),
    provenanceTh: ({ mode }) => `สร้างจากเนื้อหา${BOOK} หน้า 188${mode === 'random' ? ' โดยเปลี่ยนพลังงานรวม' : ''}`,
    unitLabel: 'คู่',
    build: ({ energy }) => {
      const pairMeV = annihilationEnergyMeV('e');
      const pairJ = joulesFromMeV(pairMeV);
      const pairs = pairsForEnergy('e', energy);
      return {
        stemTh:
          `การประลัยของอิเล็กตรอนกับโพซิตรอนให้พลังงานรวม ${math(`${TEN(energy)}\\ \\text{J}`)} มีอิเล็กตรอนและโพซิตรอนประลัยไปกี่คู่ โดยไม่พิจารณาพลังงานจลน์เริ่มต้น ` +
          `กำหนดมวลของอิเล็กตรอน ${math('0.511\\ \\text{MeV}/c^2')} และ ${EV_GIVEN} (${THREE_FIGURES})`,
        expected: pairs,
        solution: {
          given: [`E = ${TEN(energy)}\\ \\text{J}`, 'm = 0.511\\ \\text{MeV}/c^2'],
          steps: [
            { labelTh: 'พลังงานจากการประลัย 1 คู่', latex: `E_1 = 2mc^2 = ${pairMeV.toFixed(3)}\\ \\text{MeV} = ${TEN(pairJ, 4)}\\ \\text{J}` },
            { labelTh: 'จำนวนคู่', latex: `N = \\dfrac{E}{E_1} = \\dfrac{${TEN(energy)}}{${TEN(pairJ, 4)}} = ${TEN(pairs)}` }
          ],
          answerLatex: `N = ${TEN(pairs)}`,
          notes: []
        }
      };
    }
  }),
  numericTemplate({
    id: 'N4', category: 'calculation', part: 'C',
    standard: Object.freeze({ particle: 'pion' }),
    grid: Object.freeze({ particle: ['proton', 'tau', 'b', 'W', 'Z', 'H'] }),
    provenanceTh: ({ mode }) => `สร้างจากข้อสังเกตเรื่องหน่วยมวลใน${BOOK} หน้า 194${mode === 'random' ? ' โดยเปลี่ยนชนิดของอนุภาค' : ''}`,
    unitLabel: 'กิโลกรัม (kg)',
    build: ({ particle }) => {
      const massMeV = massOf(particle);
      const energyJ = joulesFromMeV(massMeV);
      const massKg = massKgFromMeV(massMeV);
      const [value, unit] = getParticle(particle).massLabel.split('/')[0].split(' ');
      return {
        stemTh:
          `${nameOf(particle)}มีมวล ${math(massLatex(particle))} คิดเป็นกี่กิโลกรัม ` +
          `กำหนด ${EV_GIVEN} และ ${math(`c = ${TEN(SPEED_OF_LIGHT, 4)}\\ \\text{m/s}`)} (${THREE_FIGURES})`,
        expected: massKg,
        solution: {
          given: [`mc^2 = ${value}\\ \\text{${unit}}`, `c = ${TEN(SPEED_OF_LIGHT, 4)}\\ \\text{m/s}`],
          steps: [
            { labelTh: 'เปลี่ยนพลังงานเป็นจูล', latex: `mc^2 = (${value} \\times 10^{${unit === 'GeV' ? 9 : 6}})(${TEN(ELEMENTARY_CHARGE_C, 4)}\\ \\text{J}) = ${TEN(energyJ, 4)}\\ \\text{J}` },
            { labelTh: 'หารด้วยอัตราเร็วแสงยกกำลังสอง', latex: `m = \\dfrac{${TEN(energyJ, 4)}}{(${TEN(SPEED_OF_LIGHT, 4)})^2} = ${TEN(massKg)}\\ \\text{kg}` }
          ],
          answerLatex: `m = ${TEN(massKg)}\\ \\text{kg}`,
          notes: []
        }
      };
    }
  }),
  numericTemplate({
    id: 'N5', category: 'calculation', part: 'B',
    standard: Object.freeze({ momentum: 1e-18 }),
    grid: Object.freeze({ momentum: [2e-18, 2.5e-18, 4e-18, 5e-18, 8e-18, 2e-17] }),
    provenanceTh: ({ mode }) => `สร้างจาก${BOOK} คำถามท้ายบทที่ 20 ข้อ 26${mode === 'random' ? ' โดยเปลี่ยนโมเมนตัม' : ''}`,
    unitLabel: 'เมตร (m)',
    build: ({ momentum }) => {
      const wavelength = deBroglieWavelength(momentum);
      return {
        stemTh:
          `อิเล็กตรอนในเครื่องเร่งอนุภาคมีโมเมนตัม ${math(`${TEN(momentum)}\\ \\text{kg}\\cdot\\text{m/s}`)} มีความยาวคลื่นเดอบรอยล์กี่เมตร ` +
          `กำหนด ${math(`h = ${TEN(PLANCK_CONSTANT, 4)}\\ \\text{J}\\cdot\\text{s}`)} (${THREE_FIGURES})`,
        expected: wavelength,
        solution: {
          given: [`p = ${TEN(momentum)}\\ \\text{kg}\\cdot\\text{m/s}`, `h = ${TEN(PLANCK_CONSTANT, 4)}\\ \\text{J}\\cdot\\text{s}`],
          steps: [
            { labelTh: 'สมการความยาวคลื่นเดอบรอยล์', latex: '\\lambda = \\dfrac{h}{p}' },
            { labelTh: 'แทนค่า', latex: `\\lambda = \\dfrac{${TEN(PLANCK_CONSTANT, 4)}}{${TEN(momentum)}} = ${TEN(wavelength)}\\ \\text{m}` }
          ],
          answerLatex: `\\lambda = ${TEN(wavelength)}\\ \\text{m}`,
          notes: [{ kind: 'info', textTh: 'โมเมนตัมยิ่งสูง ความยาวคลื่นยิ่งสั้น จึงใช้ศึกษาสิ่งที่เล็กลงได้' }]
        }
      };
    }
  }),

  // ============================== Category 3 — application ==============================
  choiceTemplate({
    id: 'A1', category: 'application', part: 'E',
    provenanceTh: `PART E · สร้างจากเนื้อหา${BOOK} หน้า 201 และรูป 20.55 · เชื่อมกับ SIM03`,
    stemTh: 'เครื่องเพทหาตำแหน่งของเซลล์มะเร็งได้อย่างไร',
    options: [
      { id: 'a', textTh: 'วัดความเข้มของรังสีเอกซ์ที่ทะลุผ่านเนื้อเยื่อแต่ละชนิดในแนวเดียว' },
      { id: 'b', textTh: 'หาจุดตัดของแนวหัววัดหลายคู่ที่รับโฟตอนซึ่งไปในทิศตรงข้ามกัน' },
      { id: 'c', textTh: 'ถ่ายภาพโพซิตรอนที่วิ่งจากเซลล์มะเร็งออกมาถึงหัววัดโดยตรง' },
      { id: 'd', textTh: 'วัดเวลาที่โปรตอนใช้เคลื่อนที่จากเครื่องเร่งไปถึงเซลล์มะเร็ง' }
    ],
    correctOptionId: 'b',
    explanationTh:
      'โพซิตรอนประลัยกับอิเล็กตรอนในเนื้อเยื่อ ได้โฟตอนสองตัวไปในทิศตรงข้ามกันถึงหัววัดหนึ่งคู่ แนวของหัววัดหลายคู่ตัดกันที่ตำแหน่งเกิดการประลัย เซลล์มะเร็งดูดกลืนกลูโคสมาก จึงเกิดการประลัยที่นั่นมาก'
  }),
  choiceTemplate({
    id: 'A2', category: 'application', part: 'E',
    provenanceTh: `PART E · ${BOOK} คำถามท้ายบทที่ 20 ข้อ 31`,
    stemTh: 'ข้อใดเป็นข้อดีของการบำบัดด้วยโปรตอนเมื่อเทียบกับการใช้รังสีเอกซ์รักษามะเร็งที่อยู่ลึก',
    options: [
      { id: 'a', textTh: 'เนื้อเยื่อดีรอบเซลล์มะเร็งได้รับปริมาณรังสีน้อยกว่า' },
      { id: 'b', textTh: 'ผิวหนังได้รับพลังงานส่วนใหญ่ของโปรตอนแทนเซลล์มะเร็ง' },
      { id: 'c', textTh: 'โปรตอนทะลุผ่านร่างกายออกไปทั้งหมด จึงไม่มีผลต่อเซลล์' },
      { id: 'd', textTh: 'ใช้โปรตอนพลังงานต่ำ จึงไม่ต้องใช้เครื่องเร่งอนุภาค' }
    ],
    correctOptionId: 'a',
    explanationTh:
      'โปรตอนถ่ายโอนพลังงานส่วนใหญ่ให้เซลล์มะเร็ง เนื้อเยื่อดีก่อนถึงได้รับรังสีค่อนข้างน้อยและด้านหลังแทบไม่ได้รับ ส่วนรังสีเอกซ์ให้ปริมาณรังสีมากทั้งก่อนถึงและหลังเซลล์มะเร็ง การบำบัดนี้ต้องใช้เครื่องเร่งให้โปรตอนมีพลังงานสูง'
  }),
  choiceTemplate({
    id: 'A3', category: 'application', part: 'E',
    provenanceTh: `PART E · ดัดแปลงจาก${BOOK} คำถามท้ายบทที่ 20 ข้อ 32`,
    stemTh: 'ข้อใดจับคู่การใช้ประโยชน์กับหลักการทางฟิสิกส์อนุภาคได้ถูกต้อง',
    options: [
      { id: 'a', textTh: 'การผลิตชิป – ใช้นิวทริโนฝังลงในเนื้อของสารกึ่งตัวนำ' },
      { id: 'b', textTh: 'การเชื่อมโลหะงานประณีต – ใช้โฟตอนจากการประลัยของโพซิตรอน' },
      { id: 'c', textTh: 'แสงซินโครตรอน – ได้จากโปรตอนที่หยุดนิ่งอยู่ในสนามแม่เหล็กคงตัว' },
      { id: 'd', textTh: 'เครื่องสแกนกระเป๋า – ใช้รังสีเอกซ์จากอิเล็กตรอนที่ชนเป้าโลหะ' }
    ],
    correctOptionId: 'd',
    explanationTh:
      'เครื่องสแกนกระเป๋าใช้รังสีเอกซ์ที่เกิดจากการเร่งอิเล็กตรอนให้ชนเป้าโลหะ ส่วนการผลิตชิปเร่งไอออนฝังลงในสารกึ่งตัวนำ การเชื่อมโลหะใช้ลำอิเล็กตรอน และแสงซินโครตรอนได้จากอิเล็กตรอนความเร็วสูงที่เลี้ยวโค้ง'
  }),
  numericTemplate({
    id: 'A4', category: 'application', part: 'B',
    standard: Object.freeze({ particle: 'proton' }),
    grid: Object.freeze({ particle: ['tau', 's', 'c'] }),
    provenanceTh: ({ mode }) => `สร้างจากเนื้อหา${BOOK} หน้า 189 (มีซอนที่ยุกะวะทำนายมีมวลอยู่ระหว่างอิเล็กตรอนกับโปรตอน)${mode === 'random' ? ' โดยเปลี่ยนชนิดของอนุภาค' : ''}`,
    unitLabel: 'เท่า',
    build: ({ particle }) => {
      const ratio = massOf(particle) / massOf('e');
      const mass = massMeVText(particle);
      return {
        stemTh:
          `${nameOf(particle)}มีมวล ${math(`${mass}\\ \\text{MeV}/c^2`)} คิดเป็นกี่เท่าของมวลอิเล็กตรอน ` +
          `กำหนดมวลของอิเล็กตรอน ${math('0.511\\ \\text{MeV}/c^2')} (${THREE_FIGURES})`,
        expected: ratio,
        solution: {
          given: [`m = ${mass}\\ \\text{MeV}/c^2`, 'm_{\\text{e}} = 0.511\\ \\text{MeV}/c^2'],
          steps: [
            { labelTh: 'หน่วยเหมือนกัน จึงหารกันได้โดยไม่ต้องแปลงเป็นกิโลกรัม', latex: '\\dfrac{m}{m_{\\text{e}}}' },
            { labelTh: 'แทนค่า', latex: `\\dfrac{m}{m_{\\text{e}}} = \\dfrac{${mass}}{0.511} = ${TEN(ratio)}` }
          ],
          answerLatex: `\\dfrac{m}{m_{\\text{e}}} = ${TEN(ratio)}`,
          notes: particle === 'proton'
            ? [{ kind: 'info', textTh: 'ยุกะวะทำนายว่ามีซอนมีมวลประมาณ 200 เท่าของอิเล็กตรอน จึงอยู่ระหว่างอิเล็กตรอนกับโปรตอน' }]
            : []
        }
      };
    }
  }),
  numericTemplate({
    id: 'A5', category: 'application', part: 'C',
    standard: Object.freeze({ pair: 'electromagnetic-weak' }),
    grid: Object.freeze({ pair: ['strong-weak', 'strong-electromagnetic', 'weak-gravity', 'electromagnetic-gravity'] }),
    provenanceTh: ({ mode }) => `สร้างจากความแรงของแรงพื้นฐานใน${BOOK} หน้า 195–196${mode === 'random' ? ' โดยเปลี่ยนคู่ของแรง' : ''}`,
    unitLabel: 'เท่า',
    build: ({ pair }) => {
      const [strong, weak] = pair.split('-').map((id) => FORCES[id]);
      const exponent = (force) => Math.round(Math.log10(force.relativeStrength));
      const power = (force) => (exponent(force) === 0 ? '1' : `10^{${exponent(force)}}`);
      const difference = exponent(strong) - exponent(weak);
      const relative = [strong, weak].filter((force) => force.id !== 'strong')
        .map((force) => `${force.nameTh}มีความแรงประมาณ ${math(power(force))} เท่าของแรงเข้ม`).join(' และ');
      return {
        stemTh: `${relative} ${strong.nameTh}มีความแรงประมาณกี่เท่าของ${weak.nameTh} (พิมพ์กำลังของสิบได้ เช่น 10^6)`,
        expected: 10 ** difference,
        expectedText: difference < 4 ? `${10 ** difference} เท่า` : undefined,
        solution: {
          given: [strong, weak].map((force) => `F_{\\text{${FORCE_LETTER[force.id]}}} = ${power(force)}\\,F_{\\text{${FORCE_LETTER.strong}}}`),
          steps: [
            { labelTh: 'เทียบความแรงกับแรงเข้มเหมือนกัน จึงหารกันได้', latex: `\\dfrac{F_{\\text{${FORCE_LETTER[strong.id]}}}}{F_{\\text{${FORCE_LETTER[weak.id]}}}}` },
            { labelTh: 'แทนค่า', latex: `\\dfrac{${power(strong)}}{${power(weak)}} = 10^{${difference}}` }
          ],
          answerLatex: `\\dfrac{F_{\\text{${FORCE_LETTER[strong.id]}}}}{F_{\\text{${FORCE_LETTER[weak.id]}}}} \\approx 10^{${difference}}`,
          notes: []
        }
      };
    }
  })
]);

// ---------------------------------------------------------------------------------------------
// Public API
// ---------------------------------------------------------------------------------------------

const TEMPLATE_BY_ID = new Map(TEMPLATES.map((template) => [template.id, template]));

/** Strides that make the student number R modify the k-th generated parameter. */
const STUDENT_STRIDES = Object.freeze([1, 2, 3, 5]);

/** The ids of all templates in practice order. */
export const PRACTICE_TEMPLATE_IDS = Object.freeze(TEMPLATES.map((template) => template.id));

/**
 * @param {string} id
 * @returns {{ id: string, category: string, kind: 'concept'|'calculation', type: 'choice'|'numeric', part: string }}
 * @throws {RangeError} For an unknown id.
 */
export function describeTemplate(id) {
  const template = TEMPLATE_BY_ID.get(id);
  if (!template) throw new RangeError(`Unknown question template: "${id}"`);
  return Object.freeze({
    id: template.id,
    category: template.category,
    kind: template.kind,
    type: template.type,
    part: template.part
  });
}

/** @returns {ReturnType<typeof describeTemplate>[]} All templates, in practice order. */
export function listTemplates() {
  return TEMPLATES.map((template) => describeTemplate(template.id));
}

/** The standard-mode answers, calculated once per template (never stored as a table in the source). */
const STANDARD_ANSWERS = new Map();
function standardAnswerOf(template) {
  if (!STANDARD_ANSWERS.has(template.id)) {
    STANDARD_ANSWERS.set(template.id, template.build({ ...template.standard }).expected);
  }
  return STANDARD_ANSWERS.get(template.id);
}

/** Relative tolerance of one question: its own value, or the ±3% default (decision R2-D03). */
const toleranceOf = (template) => template.tolerance ?? APP_CONFIG.numericAnswerTolerance;

/** True when the textbook answer would be accepted for these random parameters (it could be passed by memory). */
function acceptsStandardAnswer(template, params) {
  return isWithinRelativeTolerance(standardAnswerOf(template), template.build(params).expected, toleranceOf(template));
}

/**
 * Generate the random-mode parameters of one template for one attempt.
 * @param {typeof TEMPLATES[number]} template
 * @param {number} studentNumber - R, already validated.
 * @param {number} seed - Attempt seed B.
 * @returns {Record<string, number|string>}
 * @throws {QuestionGenerationError} When no candidate passes the safety check.
 */
function generateRandomParams(template, studentNumber, seed) {
  const keys = Object.keys(template.grid);
  const retries = ASSESSMENT_SETTINGS.maxGenerationRetries;
  for (let attempt = 0; attempt <= retries; attempt += 1) {
    const random = createSeededRandom(hashSeed(seed, template.id, attempt));
    const params = {};
    keys.forEach((key, k) => {
      const values = template.grid[key];
      const base = randomIndex(random, values.length);
      params[key] = values[(base + studentNumber * STUDENT_STRIDES[k]) % values.length];
    });
    if (template.check(params) && !acceptsStandardAnswer(template, params)) return params;
  }
  throw new QuestionGenerationError(template.id, retries);
}

/**
 * A limit of the accepted range with three significant figures (or every digit before the decimal
 * point of a number below 10 000), rounded INWARDS: a limit shown to the learner is always accepted.
 * @param {number} value
 * @param {1|-1} inwards - +1 for the lower limit, -1 for the upper limit.
 */
function formatRangeLimit(value, inwards) {
  const exponent = Math.floor(Math.log10(value));
  const figures = exponent >= 3 && exponent < 4 ? 4 : 3;
  let shown = Number(value.toPrecision(figures));
  if (inwards * (shown - value) < -1e-9 * value) shown += inwards * 10 ** (exponent - figures + 1);
  return formatSignificant(shown, figures);
}

/** @returns {string} Accepted answer range with its unit, or the exact value when every digit counts. */
function acceptedRangeText(expected, tolerance, unitLabel) {
  if (tolerance === 0) return String(expected);
  const low = formatRangeLimit(expected * (1 - tolerance), 1);
  const high = formatRangeLimit(expected * (1 + tolerance), -1);
  return `${low} – ${high} ${unitLabel}`;
}

/**
 * Build one question.
 * @param {string} templateId - One of PRACTICE_TEMPLATE_IDS.
 * @param {{ mode: 'standard'|'random', studentNumber?: number, seed?: number }} context
 *   `studentNumber` (1–40) and `seed` are required in random mode and ignored in standard mode.
 * @returns {Readonly<object>} A question, see the file header; numeric ones carry `expected`,
 *   `tolerance`, `unitLabel`, `expectedText`, `acceptedRangeText` and `solution`; choice ones carry
 *   `options` (display order), `correctOptionId` and `explanationTh`.
 * @throws {RangeError|TypeError|QuestionGenerationError}
 */
export function buildQuestion(templateId, { mode, studentNumber, seed } = {}) {
  const template = TEMPLATE_BY_ID.get(templateId);
  if (!template) throw new RangeError(`Unknown question template: "${templateId}"`);
  if (mode !== 'standard' && mode !== 'random') {
    throw new RangeError(`mode must be "standard" or "random" (received: ${String(mode)})`);
  }
  if (mode === 'random') {
    const { min, max } = ASSESSMENT_SETTINGS.studentNumberRange;
    if (!Number.isInteger(studentNumber) || studentNumber < min || studentNumber > max) {
      throw new RangeError(`studentNumber must be an integer from ${min} to ${max} (received: ${String(studentNumber)})`);
    }
    if (!Number.isInteger(seed)) throw new TypeError(`seed must be an integer (received: ${String(seed)})`);
  }

  const base = {
    id: template.id,
    category: template.category,
    kind: template.kind,
    type: template.type,
    part: template.part,
    mode
  };

  if (template.type === 'choice') {
    const options = mode === 'random'
      ? seededShuffle(template.options, createSeededRandom(hashSeed(seed, template.id, 'options')))
      : [...template.options];
    return Object.freeze({
      ...base,
      provenanceTh: template.provenanceTh,
      stemTh: template.stemTh,
      options: Object.freeze(options.map((option) => Object.freeze({ ...option }))),
      correctOptionId: template.correctOptionId,
      explanationTh: template.explanationTh,
      params: Object.freeze({})
    });
  }

  const params = mode === 'standard' ? { ...template.standard } : generateRandomParams(template, studentNumber, seed);
  const built = template.build(params);
  const tolerance = toleranceOf(template);
  const decimals = built.decimals;
  return Object.freeze({
    ...base,
    provenanceTh: template.provenanceTh({ mode }),
    stemTh: built.stemTh,
    unitLabel: template.unitLabel,
    expected: built.expected,
    tolerance,
    expectedText: built.expectedText ?? `${formatSignificant(built.expected, decimals)} ${template.unitLabel}`,
    acceptedRangeText: acceptedRangeText(built.expected, tolerance, template.unitLabel),
    solution: Object.freeze(built.solution),
    params: Object.freeze({ ...params })
  });
}

/**
 * The practice questions in order (category 1, then 2, then 3).
 * @param {{ mode: 'standard'|'random', studentNumber?: number, seed?: number }} context
 * @returns {Readonly<object>[]}
 */
export function buildPracticePaper(context) {
  return PRACTICE_TEMPLATE_IDS.map((id) => buildQuestion(id, context));
}

/**
 * The questions of one practice exam: 3 concept + 2 calculation questions drawn from the bank with a
 * seeded shuffle, concept questions first. The numbers are generated in random mode.
 * @param {{ studentNumber: number, seed: number }} context
 * @returns {Readonly<object>[]} Exactly `examConceptQuestions + examCalculationQuestions` questions.
 */
export function buildExamPaper({ studentNumber, seed }) {
  const concept = TEMPLATES.filter((template) => template.kind === 'concept').map((template) => template.id);
  const calculation = TEMPLATES.filter((template) => template.kind === 'calculation').map((template) => template.id);
  const pick = (pool, label, count) =>
    seededShuffle(pool, createSeededRandom(hashSeed(seed, 'exam', label))).slice(0, count);

  const ids = [
    ...pick(concept, 'concept', ASSESSMENT_SETTINGS.examConceptQuestions),
    ...pick(calculation, 'calculation', ASSESSMENT_SETTINGS.examCalculationQuestions)
  ];
  return ids.map((id) => buildQuestion(id, { mode: 'random', studentNumber, seed }));
}
