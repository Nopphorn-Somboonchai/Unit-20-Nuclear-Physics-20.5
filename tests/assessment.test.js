/**
 * @file assessment.test.js
 * @description Tests for PRA01 (practice) and EXAM01 (timed practice exam) without a browser:
 *  - utils: seeded random numbers, numeric answer parsing and the ±3% tolerance;
 *  - rules: identity validation (reject, never clamp), answer checking, scoring (2 points each, pass at 6);
 *  - bank: 20 questions in 3 categories; every answer is recomputed here from numbers written in this
 *    file, without the physics modules of the site;
 *  - practice session: checking, retrying, progress;
 *  - exam: 5 questions / 10 points / 15 minutes, timing derived from the start time, recovery,
 *    tampered records, and the saved result against the Physics Learning Standard schema.
 *
 * Run with: node tests/assessment.test.js
 */

import { readFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

import { run, assert, assertClose, assertThrows } from './helpers/harness.js';
import { APP_CONFIG, ASSESSMENT_SETTINGS } from '../src/shared/config.js';
import { createSeededRandom, hashSeed, randomIndex, seededShuffle } from '../src/utils/seeded-random.js';
import { parseNumericAnswer, isWithinRelativeTolerance } from '../src/utils/numeric-answer.js';
import {
  PRACTICE_TEMPLATE_IDS,
  QUESTION_CATEGORIES,
  QuestionGenerationError,
  buildExamPaper,
  buildPracticePaper,
  buildQuestion,
  describeTemplate,
  listTemplates
} from '../src/application/assessment-bank.js';
import {
  formatAttemptCode,
  gradeAnswer,
  scorePaper,
  validateClassroom,
  validateFullName,
  validateLearner,
  validateStudentNumber
} from '../src/application/assessment-rules.js';
import { PracticeSession } from '../src/application/practice-session.js';
import {
  ASSESSMENT_STATUS,
  AssessmentInputError,
  EXAM_RULES,
  TimedAssessment
} from '../src/application/timed-assessment.js';
import { LocalStorageAdapter } from '../src/adapters/storage/local-storage.js';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const SCHEMA = JSON.parse(
  readFileSync(
    join(ROOT, '.agents', 'skills', 'physics-learning-standard', 'references', 'schemas', 'assessment-session.schema.json'),
    'utf8'
  )
);

const STUDENT_NUMBERS = Array.from({ length: 40 }, (_, i) => i + 1);
const SEEDS = [1, 7, 12345, 987654321, 0xdeadbeef, 0xffffffff];
const T0 = 1_700_000_000_000;
const MINUTE = 60_000;
const LEARNER = Object.freeze({ fullName: 'สมชาย ใจดี', classroom: 'ม.6/1', studentNumber: '7' });

/** The right answer for a question, typed the way a learner would. */
const correctAnswer = (question) => (question.type === 'choice' ? question.correctOptionId : String(question.expected));
/** An answer that is certainly wrong (and readable). */
const wrongAnswer = (question) => {
  if (question.type === 'numeric') return String(question.expected * 2);
  return question.options.find((option) => option.id !== question.correctOptionId).id;
};

/** A small JSON-Schema checker for the subset of keywords that assessment-session.schema.json uses. */
function schemaErrors(value, schema, path = '$') {
  const errors = [];
  const types = [].concat(schema.type ?? []);
  const typeOf = (v) => (v === null ? 'null' : Array.isArray(v) ? 'array' : Number.isInteger(v) ? 'integer' : typeof v);
  if (types.length > 0) {
    const actual = typeOf(value);
    const ok = types.some((t) => t === actual || (t === 'number' && actual === 'integer'));
    if (!ok) return [`${path}: expected ${types.join('|')} but got ${actual}`];
  }
  if ('const' in schema && value !== schema.const) errors.push(`${path}: must equal ${schema.const}`);
  if (schema.enum && !schema.enum.includes(value)) errors.push(`${path}: "${value}" is not one of ${schema.enum.join(', ')}`);
  if (typeof value === 'string' && schema.minLength && value.length < schema.minLength) errors.push(`${path}: too short`);
  if (typeof value === 'string' && schema.format === 'date-time' && Number.isNaN(Date.parse(value))) errors.push(`${path}: not a date-time`);
  if (typeof value === 'number') {
    if (schema.minimum !== undefined && value < schema.minimum) errors.push(`${path}: below minimum`);
    if (schema.exclusiveMinimum !== undefined && value <= schema.exclusiveMinimum) errors.push(`${path}: not above ${schema.exclusiveMinimum}`);
  }
  if (Array.isArray(value) && schema.items) {
    value.forEach((item, i) => errors.push(...schemaErrors(item, schema.items, `${path}[${i}]`)));
  }
  if (value && typeof value === 'object' && !Array.isArray(value)) {
    for (const key of schema.required ?? []) if (!(key in value)) errors.push(`${path}: missing "${key}"`);
    for (const [key, child] of Object.entries(value)) {
      if (schema.properties?.[key]) errors.push(...schemaErrors(child, schema.properties[key], `${path}.${key}`));
      else if (schema.additionalProperties === false) errors.push(`${path}: unexpected property "${key}"`);
    }
  }
  return errors;
}

// ---------------------------------------------------------------------------------------------
await run('Seeded random numbers — attempt-scoped determinism', {
  'the same seed always gives the same sequence; different seeds differ'() {
    const a = createSeededRandom(42);
    const b = createSeededRandom(42);
    const c = createSeededRandom(43);
    const seqA = Array.from({ length: 8 }, () => a());
    assert.deepEqual(seqA, Array.from({ length: 8 }, () => b()));
    assert.notDeepEqual(seqA, Array.from({ length: 8 }, () => c()));
    assert.ok(seqA.every((x) => x >= 0 && x < 1));
  },
  'a non-integer seed is rejected (no silent fallback to a clock or Math.random)'() {
    for (const bad of [1.5, NaN, '5', null, undefined, Infinity]) assertThrows(() => createSeededRandom(bad), TypeError, String(bad));
  },
  'hashSeed mixes its parts and is stable'() {
    assert.equal(hashSeed(1, 'N1', 0), hashSeed(1, 'N1', 0));
    assert.notEqual(hashSeed(1, 'N1', 0), hashSeed(1, 'N1', 1));
    assert.notEqual(hashSeed(1, 'N1'), hashSeed(1, 'N2'));
    assert.ok(Number.isInteger(hashSeed(5, 'x')) && hashSeed(5, 'x') >= 0 && hashSeed(5, 'x') <= 0xffffffff);
  },
  'randomIndex stays inside the range and seededShuffle is a permutation that leaves the input alone'() {
    const random = createSeededRandom(9);
    for (let i = 0; i < 200; i += 1) {
      const index = randomIndex(random, 7);
      assert.ok(Number.isInteger(index) && index >= 0 && index < 7);
    }
    const input = Object.freeze(['a', 'b', 'c', 'd', 'e']);
    const shuffled = seededShuffle(input, createSeededRandom(3));
    assert.deepEqual([...shuffled].sort(), ['a', 'b', 'c', 'd', 'e']);
    assert.deepEqual(shuffled, seededShuffle(input, createSeededRandom(3)));
  }
});

await run('Numeric answers — parsing and the ±3% tolerance', {
  'plain decimals, scientific notation and fractions are read'() {
    const cases = [
      ['0.167', 0.167], ['7.94e-15', 7.94e-15], ['7.94E-15', 7.94e-15], ['7.94×10^-15', 7.94e-15],
      ['7.94 x 10^-15', 7.94e-15], ['7.94*10^-15', 7.94e-15], ['7.94×10⁻¹⁵', 7.94e-15],
      ['  50.9 ', 50.9], ['−3', -3], ['1/2', 0.5], ['4.08e4', 40800]
    ];
    for (const [text, expected] of cases) {
      const parsed = parseNumericAnswer(text);
      assert.ok(parsed.ok, `"${text}" should be readable`);
      assertClose(parsed.value, expected, 1e-12, text);
    }
  },
  'a power of ten alone is read, and a superscript is never read as ordinary digits'() {
    for (const text of ['10^3', '10³', '1×10³', '10^(3)', '1e3']) assert.deepEqual(parseNumericAnswer(text), { ok: true, value: 1000 }, text);
    assertClose(parseNumericAnswer('10⁻²').value, 0.01, 1e-12);
    assertClose(parseNumericAnswer('10³⁴').value, 1e34, 1e-12);
    for (const text of ['5²', '2^3']) assert.deepEqual(parseNumericAnswer(text), { ok: false, reason: 'format' }, text);
  },
  'Thai digits are read as the same number'() {
    assert.deepEqual(parseNumericAnswer('๕๐.๙'), { ok: true, value: 50.9 });
  },
  'empty, unreadable, unit-carrying or out-of-range text is rejected with a reason'() {
    assert.deepEqual(parseNumericAnswer(''), { ok: false, reason: 'empty' });
    assert.deepEqual(parseNumericAnswer('   '), { ok: false, reason: 'empty' });
    for (const text of ['abc', '7.94e-15 m', '1,000', '5 nm', '1.2.3', '--4', '7.94×10^']) {
      const parsed = parseNumericAnswer(text);
      assert.equal(parsed.ok, false, `"${text}" must be rejected`);
      assert.equal(parsed.reason, 'format', text);
    }
    for (const text of ['1e999', '1/0']) assert.equal(parseNumericAnswer(text).ok, false, text);
  },
  'tolerance is relative, inclusive at ±3% and symmetric'() {
    assert.ok(isWithinRelativeTolerance(100, 100, 0.03));
    assert.ok(isWithinRelativeTolerance(103, 100, 0.03), 'exactly +3% is accepted');
    assert.ok(isWithinRelativeTolerance(97, 100, 0.03), 'exactly −3% is accepted');
    assert.ok(!isWithinRelativeTolerance(103.01, 100, 0.03));
    assert.ok(!isWithinRelativeTolerance(96.99, 100, 0.03));
    assert.ok(isWithinRelativeTolerance(7.8e-15, 7.94e-15, 0.03), 'relative: works at 1e-15 scale');
    assert.ok(!isWithinRelativeTolerance(7.5e-15, 7.94e-15, 0.03));
    assert.ok(isWithinRelativeTolerance(-103, -100, 0.03), 'negative expected values use the magnitude');
  },
  'a zero or non-finite expected value, or a bad tolerance, throws instead of passing silently'() {
    assertThrows(() => isWithinRelativeTolerance(1, 0, 0.03), RangeError, 'zero expected');
    assertThrows(() => isWithinRelativeTolerance(1, Infinity, 0.03), RangeError, 'infinite expected');
    assertThrows(() => isWithinRelativeTolerance(1, NaN, 0.03), RangeError, 'NaN expected');
    assertThrows(() => isWithinRelativeTolerance(1, 1, -0.1), RangeError, 'negative tolerance');
  }
});

await run('Rules — identity input is rejected, never clamped or corrected', {
  'student number 1–40 is accepted, including Thai digits and surrounding spaces'() {
    for (const n of STUDENT_NUMBERS) assert.deepEqual(validateStudentNumber(n), { ok: true, value: n });
    assert.deepEqual(validateStudentNumber(' 7 '), { ok: true, value: 7 });
    assert.deepEqual(validateStudentNumber('๓๕'), { ok: true, value: 35 });
    assert.deepEqual(validateStudentNumber('40'), { ok: true, value: 40 });
  },
  'out-of-range, fractional, empty and non-numeric student numbers fail with a Thai message'() {
    for (const bad of [0, 41, -1, 1.5, '0', '41', '', '  ', 'abc', '3.5', '1e1', '+7', null, undefined, NaN, '1000', {}]) {
      const result = validateStudentNumber(bad);
      assert.equal(result.ok, false, `${JSON.stringify(bad)} must be rejected`);
      assert.match(result.messageTh, /เลขที่/);
      assert.ok(!('value' in result), 'no corrected value is offered');
    }
  },
  'full name and class: trimmed, spaces collapsed, bad characters and bad lengths rejected'() {
    assert.deepEqual(validateFullName('  สมชาย   ใจดี '), { ok: true, value: 'สมชาย ใจดี' });
    assert.deepEqual(validateClassroom(' ม.6/1 '), { ok: true, value: 'ม.6/1' });
    for (const bad of ['', ' ', 'ก', 'x'.repeat(61), 'สมชาย<script>', 'a@b.com', '12345', null, 5]) {
      assert.equal(validateFullName(bad).ok, false, `name ${JSON.stringify(bad)}`);
    }
    for (const bad of ['', ' ', 'ม.6/1'.repeat(8), 'ม.6<1>', null]) {
      assert.equal(validateClassroom(bad).ok, false, `class ${JSON.stringify(bad)}`);
    }
  },
  'validateLearner reports one message per invalid field and the clean value when all are valid'() {
    const ok = validateLearner(LEARNER);
    assert.deepEqual(ok, { ok: true, value: { fullName: 'สมชาย ใจดี', classroom: 'ม.6/1', studentNumber: 7 } });
    const bad = validateLearner({ fullName: '', classroom: 'ม.6/1', studentNumber: '99' });
    assert.equal(bad.ok, false);
    assert.deepEqual(Object.keys(bad.errors).sort(), ['fullName', 'studentNumber']);
    assert.equal(validateLearner().ok, false, 'no input at all is invalid');
  },
  'the attempt code is eight upper-case hex digits'() {
    assert.equal(formatAttemptCode(255), '000000FF');
    assert.equal(formatAttemptCode(0xdeadbeef), 'DEADBEEF');
    assert.equal(formatAttemptCode(0), '00000000');
  }
});

/**
 * Independent answers: each function works from the text of the question that the learner sees, with
 * nothing imported from `src/physics`. It therefore also proves that the stem gives every number
 * that is needed. LaTeX powers of ten are read as numbers.
 */
const stemNumbers = (question) => [...question.stemTh.matchAll(/(\d+(?:\.\d+)?)(?: \\times 10\^\{(-?\d+)\})?/g)]
  .map(([, mantissa, exponent]) => Number(`${mantissa}e${exponent ?? 0}`));
const firstNumber = (question, pattern) => {
  const match = question.stemTh.match(pattern);
  assert.ok(match, `${question.id}: ${pattern} not found in ${question.stemTh}`);
  return Number(`${match[1]}e${match[2] ?? 0}`);
};
const MASS = /([\d.]+)\\ \\text\{(MeV|GeV)\}\/c\^2/;
const EV = /1\\ \\text\{eV\} = ([\d.]+) \\times 10\^\{(-?\d+)\}/;
const massInMeV = (question) => {
  const [, value, unit] = question.stemTh.match(MASS);
  return Number(value) * (unit === 'GeV' ? 1000 : 1);
};
const pairCount = (question) => firstNumber(question, / (\d+) คู่/);
const powersOfTen = (question) => [...question.stemTh.matchAll(/\\\(10\^\{(-?\d+)\}\\\)/g)].map((m) => Number(m[1]));
const oracle = {
  N1: (q) => pairCount(q) * 2 * massInMeV(q) * 1e6 * firstNumber(q, EV),
  N2: (q) => pairCount(q) * 2 * massInMeV(q),
  N3: (q) => stemNumbers(q)[0] / (2 * massInMeV(q) * 1e6 * firstNumber(q, EV)),
  N4: (q) => (massInMeV(q) * 1e6 * firstNumber(q, EV)) / firstNumber(q, /c = ([\d.]+) \\times 10\^\{(\d+)\}/) ** 2,
  N5: (q) => firstNumber(q, /h = ([\d.]+) \\times 10\^\{(-?\d+)\}/) / stemNumbers(q)[0],
  A4: (q) => massInMeV(q) / 0.511,
  A5: (q) => {
    const [first, second] = powersOfTen(q);
    return second === undefined ? 10 ** -first : 10 ** (first - second);
  }
};
const NUMERIC_IDS = Object.keys(oracle);
const RANDOM_CONTEXTS = STUDENT_NUMBERS.flatMap((studentNumber) => SEEDS.map((seed) => ({ mode: 'random', studentNumber, seed })));

await run('Question bank — 20 questions, 3 categories, PART A–E (PRA01)', {
  'there are 10 concept, 5 calculation and 5 application questions, in order'() {
    assert.equal(PRACTICE_TEMPLATE_IDS.length, ASSESSMENT_SETTINGS.practiceQuestionCount);
    assert.equal(QUESTION_CATEGORIES.length, ASSESSMENT_SETTINGS.practiceCategories);
    assert.deepEqual(QUESTION_CATEGORIES.map((c) => c.id), ['concept', 'calculation', 'application']);
    const expected = [...Array(10).fill('concept'), ...Array(5).fill('calculation'), ...Array(5).fill('application')];
    assert.deepEqual(listTemplates().map((t) => t.category), expected);
    assert.deepEqual([...PRACTICE_TEMPLATE_IDS], [
      'C1', 'C2', 'C3', 'C4', 'C5', 'C6', 'C7', 'C8', 'C9', 'C10', 'N1', 'N2', 'N3', 'N4', 'N5', 'A1', 'A2', 'A3', 'A4', 'A5'
    ]);
  },
  'the questions cover PART A, B, C, D and E'() {
    assert.deepEqual([...new Set(listTemplates().map((t) => t.part))].sort(), ['A', 'B', 'C', 'D', 'E']);
  },
  'concept questions are multiple choice, calculation questions are numeric, and the exam pools are large enough'() {
    for (const t of listTemplates()) {
      if (t.category === 'concept') assert.deepEqual([t.kind, t.type], ['concept', 'choice'], t.id);
      if (t.category === 'calculation') assert.deepEqual([t.kind, t.type], ['calculation', 'numeric'], t.id);
    }
    assert.ok(listTemplates().filter((t) => t.kind === 'concept').length > ASSESSMENT_SETTINGS.examConceptQuestions);
    assert.ok(listTemplates().filter((t) => t.kind === 'calculation').length > ASSESSMENT_SETTINGS.examCalculationQuestions);
  },
  'the length of an option does not give the right answer away'() {
    const longest = [];
    const shortest = [];
    for (const question of buildPracticePaper({ mode: 'standard' }).filter((q) => q.type === 'choice')) {
      const right = question.options.find((o) => o.id === question.correctOptionId).textTh.length;
      const others = question.options.filter((o) => o.id !== question.correctOptionId).map((o) => o.textTh.length);
      if (right > Math.max(...others)) longest.push(question.id);
      if (right < Math.min(...others)) shortest.push(question.id);
      assert.ok(right <= Math.max(...others) * 1.1, `${question.id}: the right option (${right}) stands out from ${others}`);
    }
    assert.ok(longest.length <= 2, `right option is the longest in ${longest}`);
    assert.ok(shortest.length <= 2, `right option is the shortest in ${shortest}`);
  },
  'the right letters are spread over a–d in Standard Mode'() {
    const letters = buildPracticePaper({ mode: 'standard' }).filter((q) => q.type === 'choice').map((q) => q.correctOptionId);
    for (const letter of 'abcd') {
      const count = letters.filter((x) => x === letter).length;
      assert.ok(count >= 2 && count <= 5, `${letter} is right ${count} times in ${letters}`);
    }
  },
  'the correct options are the intended ones'() {
    const right = Object.fromEntries(buildPracticePaper({ mode: 'standard' }).filter((q) => q.type === 'choice')
      .map((q) => [q.id, q.options.find((o) => o.id === q.correctOptionId).textTh]));
    const expected = {
      C1: /^อิเล็กตรอน และดับเบิลยูโบซอน$/, C2: /โค้งในห้องหมอก/, C3: /พลังงานส่วนหนึ่ง.*หายไป/,
      C4: /อนุภาคสสาร อนุภาคสื่อแรง และฮิกส์โบซอน/, C5: /บีตาลบ – ดับเบิลยูโบซอนลบ/, C6: /ควาร์กดาวน์ 1 ตัวเปลี่ยนเป็นควาร์กอัพ/,
      C7: /ไม่เป็นแรงพื้นฐาน.*ผลข้างเคียงของแรงเข้ม/, C8: /^−e$/, C9: /^แรงเข้ม แรงแม่เหล็กไฟฟ้า แรงอ่อน แรงโน้มถ่วง$/,
      C10: /เร่งอิเล็กตรอนพลังงานสูง/, A1: /จุดตัดของแนวหัววัด/, A2: /เนื้อเยื่อดี.*น้อยกว่า/, A3: /เครื่องสแกนกระเป๋า – ใช้รังสีเอกซ์/
    };
    assert.deepEqual(Object.keys(right).sort(), Object.keys(expected).sort());
    for (const [id, pattern] of Object.entries(expected)) assert.match(right[id], pattern, id);
  },
  'an explanation never points to an option by its letter, because Random Mode shuffles the options'() {
    for (const q of buildPracticePaper({ mode: 'standard' }).filter((x) => x.type === 'choice')) {
      assert.doesNotMatch(q.explanationTh, /(ข้อ|ตัวเลือก) ?[ก-ง](?![ก-๙])/, q.id);
    }
  },
  'every standard question is complete: stem, answer, source, explanation or method (วิธีคิด)'() {
    for (const question of buildPracticePaper({ mode: 'standard' })) {
      assert.ok(question.stemTh.length > 10, `${question.id} stem`);
      assert.match(question.provenanceTh, /หนังสือเรียน|คู่มือครู/, `${question.id} says where the question comes from`);
      if (question.type === 'choice') {
        assert.deepEqual(question.options.map((o) => o.id), ['a', 'b', 'c', 'd'], question.id);
        assert.equal(new Set(question.options.map((o) => o.textTh)).size, 4, `${question.id} has four different options`);
        assert.ok(question.explanationTh.length > 20, `${question.id} explains why`);
      } else {
        assert.equal(question.tolerance, 0.03, `${question.id} tolerance`);
        assert.ok(question.unitLabel.length > 0, `${question.id} fixes its unit`);
        assert.ok(question.solution.steps.length >= 2, `${question.id} shows its method`);
        assert.ok(question.solution.given.length >= 1, `${question.id} lists the given values`);
        assert.ok(question.solution.answerLatex.length > 0);
        assert.match(question.acceptedRangeText, /–/, `${question.id} range`);
      }
    }
  },
  'the questions written for this site say so and never claim to be a textbook exercise'() {
    for (const id of ['N3', 'N4', 'N5', 'A4', 'A5']) {
      for (const ctx of [{ mode: 'standard' }, { mode: 'random', studentNumber: 7, seed: 1 }]) assert.match(buildQuestion(id, ctx).provenanceTh, /^สร้างจาก/, id);
    }
  },
  'standard answers match values worked out by hand'() {
    const answers = { N1: 1.637e-13, N2: 1876.5, N3: 6.108e9, N4: 2.4877e-28, N5: 6.626e-16, A4: 1836.15, A5: 1000 };
    for (const [id, value] of Object.entries(answers)) assertClose(buildQuestion(id, { mode: 'standard' }).expected, value, 5e-4, id);
  },
  'the answers printed in the teacher manual are accepted'() {
    assert.equal(gradeAnswer(buildQuestion('N1', { mode: 'standard' }), '1.6e-13').status, 'correct');
    for (const text of ['1878', '1876', '1880']) assert.equal(gradeAnswer(buildQuestion('N2', { mode: 'standard' }), text).status, 'correct', text);
  },
  'standard mode is the same on every call and ignores the student number and seed'() {
    const first = buildPracticePaper({ mode: 'standard' });
    assert.deepEqual(first, buildPracticePaper({ mode: 'standard' }));
    assert.deepEqual(first, buildPracticePaper({ mode: 'standard', studentNumber: 12, seed: 99 }));
  },
  'a question built for a bad mode, student number, seed or id is rejected'() {
    assertThrows(() => buildQuestion('N1', { mode: 'easy' }), RangeError, 'unknown mode');
    assertThrows(() => buildQuestion('N1', {}), RangeError, 'missing mode');
    for (const studentNumber of [0, 41, 2.5]) assertThrows(() => buildQuestion('N1', { mode: 'random', studentNumber, seed: 1 }), RangeError, `R = ${studentNumber}`);
    assertThrows(() => buildQuestion('N1', { mode: 'random', studentNumber: 5, seed: 1.5 }), TypeError, 'seed = 1.5');
    assertThrows(() => buildQuestion('X9', { mode: 'standard' }), RangeError, 'unknown question');
    assertThrows(() => describeTemplate('X9'), RangeError, 'unknown template');
  }
});

await run('Question bank — Random Mode, recomputed from the text of the question', {
  'the same student number and seed rebuild exactly the same questions'() {
    for (const seed of SEEDS) {
      assert.deepEqual(buildPracticePaper({ mode: 'random', studentNumber: 7, seed }), buildPracticePaper({ mode: 'random', studentNumber: 7, seed }), `seed ${seed}`);
    }
  },
  'a different seed or student number changes the numbers'() {
    const expectedOf = (studentNumber, seed) => buildPracticePaper({ mode: 'random', studentNumber, seed }).filter((q) => q.type === 'numeric').map((q) => q.expected);
    assert.notDeepEqual(expectedOf(7, 1), expectedOf(7, 2), 'seed changes the paper');
    assert.notDeepEqual(expectedOf(7, 1), expectedOf(8, 1), 'student number changes the paper');
    const distinct = new Set(STUDENT_NUMBERS.map((r) => JSON.stringify(expectedOf(r, 5))));
    assert.ok(distinct.size >= 20, `40 students should get many different papers (got ${distinct.size})`);
  },
  'every answer equals the independent calculation, for 40 students × 6 seeds and in Standard Mode'() {
    for (const context of [{ mode: 'standard' }, ...RANDOM_CONTEXTS]) {
      for (const id of NUMERIC_IDS) {
        const question = buildQuestion(id, context);
        assert.ok(Number.isFinite(question.expected) && question.expected > 0, id);
        assertClose(question.expected, oracle[id](question), 1e-3, `${id} ${JSON.stringify(question.params)}`);
      }
    }
  },
  'every answer of the method (วิธีคิด) agrees with the accepted range'() {
    for (const context of [{ mode: 'standard' }, ...RANDOM_CONTEXTS]) {
      for (const id of NUMERIC_IDS) {
        const question = buildQuestion(id, context);
        const last = question.solution.answerLatex.match(/(?:=|\\approx) (?:([\d.]+) \\times 10\^\{(-?\d+)\}|10\^\{(-?\d+)\}|([\d.]+))/);
        const value = Number(`${last[1] ?? last[4] ?? 1}e${last[2] ?? last[3] ?? 0}`);
        assert.equal(gradeAnswer(question, String(value)).status, 'correct', `${id}: ${question.solution.answerLatex}`);
      }
    }
  },
  'a question that asks for 3 significant figures gives its energy or momentum to 3 figures'() {
    for (const context of [{ mode: 'standard' }, ...RANDOM_CONTEXTS]) {
      for (const id of ['N3', 'N5']) assert.match(buildQuestion(id, context).stemTh, /\\\(\d\.\d\d \\times 10\^\{-?\d+\}\\ \\text\{(J|kg)\}/, id);
    }
  },
  'the textbook answer is never an accepted answer in Random Mode'() {
    const standard = Object.fromEntries(NUMERIC_IDS.map((id) => [id, buildQuestion(id, { mode: 'standard' }).expected]));
    for (const context of RANDOM_CONTEXTS) {
      for (const id of NUMERIC_IDS) {
        const question = buildQuestion(id, context);
        assert.ok(!isWithinRelativeTolerance(standard[id], question.expected, question.tolerance), `${id} ${JSON.stringify(context)}`);
      }
    }
  },
  'masses are never randomised: every mass in a question is one of the published values'() {
    const published = ['0.511', '105.658', '139.570', '938.272', '1776.93'];
    const units = new Map();
    for (const context of [{ mode: 'standard' }, ...RANDOM_CONTEXTS]) {
      for (const id of NUMERIC_IDS) {
        for (const [, value, unit] of buildQuestion(id, context).stemTh.matchAll(new RegExp(MASS, 'g'))) units.set(`${value} ${unit}`, true);
      }
    }
    for (const value of published) assert.ok([...units.keys()].some((x) => Number(x.split(' ')[0]) === Number(value)), `${value} is used`);
    assert.ok(units.size <= 11, [...units.keys()].join(', '));
  },
  'the accepted range shown to the learner is the range that is really accepted'() {
    const superscript = (text) => [...text].map((c) => '⁻⁰¹²³⁴⁵⁶⁷⁸⁹'.indexOf(c)).map((i) => (i === 0 ? '-' : i - 1)).join('');
    for (const context of [{ mode: 'standard' }, ...RANDOM_CONTEXTS]) {
      for (const id of NUMERIC_IDS) {
        const question = buildQuestion(id, context);
        const limits = question.acceptedRangeText.split(' – ').map((text) => text.match(/^([\d.]+)(?: × 10([⁻⁰¹²³⁴⁵⁶⁷⁸⁹]+))?/))
          .map(([, mantissa, exponent]) => (exponent ? `${mantissa}e${superscript(exponent)}` : mantissa));
        for (const [i, factor] of [0.97, 1.03].entries()) {
          assert.equal(gradeAnswer(question, limits[i]).status, 'correct', `${id}: the limit ${limits[i]} must be accepted`);
          assert.ok(Math.abs(Number(limits[i]) / (question.expected * factor) - 1) < 0.011, `${id}: ${question.acceptedRangeText} for ${question.expected}`);
        }
      }
    }
  },
  'a wide sweep (40 students × 150 attempts) never fails to generate a practice or an exam paper'() {
    for (const r of STUDENT_NUMBERS) {
      for (let i = 0; i < 150; i += 1) {
        assert.equal(buildPracticePaper({ mode: 'random', studentNumber: r, seed: hashSeed('sweep', i) }).length, 20);
        buildExamPaper({ studentNumber: r, seed: hashSeed('exam-sweep', i) });
      }
    }
  },
  'choice questions keep the same right statement but shuffle the order, per attempt'() {
    const textOf = (q) => q.options.find((o) => o.id === q.correctOptionId).textTh;
    const right = textOf(buildQuestion('C1', { mode: 'standard' }));
    const orders = new Set();
    for (const seed of SEEDS) {
      const random = buildQuestion('C1', { mode: 'random', studentNumber: 3, seed });
      assert.equal(textOf(random), right);
      orders.add(random.options.map((o) => o.textTh).join('|'));
    }
    assert.ok(orders.size >= 2, 'the option order varies between attempts');
  },
  'a question that cannot be generated raises QuestionGenerationError, never a wrong answer'() {
    const error = new QuestionGenerationError('N1', ASSESSMENT_SETTINGS.maxGenerationRetries);
    assert.equal(error.code, 'GENERATION_FAILED');
    assert.match(error.messageTh, /ไม่สามารถสร้างโจทย์/);
    assert.ok(error instanceof Error);
  }
});

await run('Rules — checking answers and scoring', {
  'multiple choice: exact option only; unknown ids are invalid, blank is blank'() {
    const q = buildQuestion('C1', { mode: 'standard' });
    assert.equal(gradeAnswer(q, q.correctOptionId).status, 'correct');
    assert.equal(gradeAnswer(q, wrongAnswer(q)).status, 'incorrect');
    assert.equal(gradeAnswer(q, 'z').status, 'invalid');
    assert.equal(gradeAnswer(q, '').status, 'blank');
    assert.equal(gradeAnswer(q, undefined).status, 'blank');
    assert.equal(gradeAnswer(q, 3).status, 'blank');
  },
  'numeric: correct inside ±3%, incorrect outside, at both edges, in several notations'() {
    const q = buildQuestion('N4', { mode: 'standard' });
    const e = q.expected;
    assert.equal(gradeAnswer(q, String(e)).status, 'correct');
    assert.equal(gradeAnswer(q, String(e * 1.0299)).status, 'correct');
    assert.equal(gradeAnswer(q, String(e * 0.9701)).status, 'correct');
    assert.equal(gradeAnswer(q, String(e * 1.0301)).status, 'incorrect');
    assert.equal(gradeAnswer(q, String(e * 0.9699)).status, 'incorrect');
    for (const text of ['2.49e-28', '2.49×10^-28', '2.49×10⁻²⁸', '24.9e-29']) assert.equal(gradeAnswer(q, text).status, 'correct', text);
    assert.equal(gradeAnswer(q, '2.49e-27').status, 'incorrect', 'wrong power of ten');
    assert.equal(gradeAnswer(q, '-2.49e-28').status, 'incorrect', 'wrong sign');
    assert.equal(gradeAnswer(buildQuestion('A4', { mode: 'standard' }), '938.272/0.511').status, 'correct', 'a fraction');
    for (const text of ['1000', '1e3', '10^3', '10³']) assert.equal(gradeAnswer(buildQuestion('A5', { mode: 'standard' }), text).status, 'correct', text);
  },
  'numeric: unreadable text is "invalid" with a help message and is not an answer yet'() {
    const q = buildQuestion('N5', { mode: 'standard' });
    for (const text of ['abc', '6.63e-16 m', '1,5']) {
      const graded = gradeAnswer(q, text);
      assert.equal(graded.status, 'invalid', text);
      assert.equal(graded.isCorrect, false);
      assert.ok(graded.messageTh.length > 10);
    }
    assert.equal(gradeAnswer(q, 'x'.repeat(ASSESSMENT_SETTINGS.maxAnswerLength + 1)).status, 'invalid', 'over-long input');
  },
  'a scored paper gives 2 points per correct answer and passes at 6 of 10'() {
    const questions = buildPracticePaper({ mode: 'standard' }).slice(0, 5);
    const answerFor = (count) =>
      Object.fromEntries(questions.map((q, i) => [q.id, i < count ? correctAnswer(q) : wrongAnswer(q)]));
    const expected = [[0, 0, false], [1, 2, false], [2, 4, false], [3, 6, true], [4, 8, true], [5, 10, true]];
    for (const [correct, score, passed] of expected) {
      const result = scorePaper(questions, answerFor(correct));
      assert.equal(result.score, score, `${correct} correct`);
      assert.equal(result.maxScore, 10);
      assert.equal(result.passed, passed, `${correct} correct → passed`);
      assert.equal(result.correctCount, correct);
      assertClose(result.percent, score * 10, 1e-12);
    }
  },
  'blank and invalid answers score 0 and are listed per question'() {
    const questions = buildPracticePaper({ mode: 'standard' }).slice(5, 10);
    const result = scorePaper(questions, { [questions[0].id]: 'abc', [questions[1].id]: '' });
    assert.equal(result.score, 0);
    assert.deepEqual(result.items.map((i) => i.status), ['invalid', 'blank', 'blank', 'blank', 'blank']);
    assert.ok(result.items.every((i) => i.maxScore === 2 && i.score === 0));
  }
});

await run('Practice session — PRA01', {
  'Standard Mode builds the 20 questions with no student number or seed'() {
    const session = new PracticeSession({ mode: 'standard' });
    assert.equal(session.questions.length, 20);
    assert.equal(session.studentNumber, null);
    assert.equal(session.seed, null);
    assert.equal(new PracticeSession().mode, 'standard', 'standard is the default');
  },
  'Random Mode needs a valid student number and an integer seed'() {
    assertThrows(() => new PracticeSession({ mode: 'random', seed: 1 }), RangeError, 'missing R');
    assertThrows(() => new PracticeSession({ mode: 'random', studentNumber: 41, seed: 1 }), RangeError, 'R out of range');
    assertThrows(() => new PracticeSession({ mode: 'random', studentNumber: '7' }), TypeError, 'missing seed');
    assertThrows(() => new PracticeSession({ mode: 'hard' }), RangeError, 'unknown mode');
    const session = new PracticeSession({ mode: 'random', studentNumber: '07', seed: 5 });
    assert.equal(session.studentNumber, 7, 'a typed student number is normalised to an integer');
    assert.deepEqual(session.questions, new PracticeSession({ mode: 'random', studentNumber: 7, seed: 5 }).questions);
  },
  'checking records correct and incorrect answers and counts progress per category'() {
    const session = new PracticeSession({ mode: 'standard' });
    assert.equal(session.getProgress().correct, 0);
    assert.equal(session.check('C1', 'c').status, 'correct');
    assert.equal(session.check('C2', 'b').status, 'incorrect');
    assert.equal(session.check('N1', '1.64e-13').status, 'correct');
    const progress = session.getProgress();
    assert.deepEqual([progress.total, progress.answered, progress.correct], [20, 3, 2]);
    assert.deepEqual(progress.categories.map((c) => [c.id, c.total, c.answered, c.correct]), [
      ['concept', 10, 2, 1], ['calculation', 5, 1, 1], ['application', 5, 0, 0]
    ]);
    assert.deepEqual(session.getState('C1'), { status: 'correct', answer: 'c' });
    assert.deepEqual(session.getState('A5'), { status: 'unanswered', answer: '' });
  },
  'a blank or unreadable answer is not counted as an attempt'() {
    const session = new PracticeSession({ mode: 'standard' });
    assert.equal(session.check('N2', '').status, 'blank');
    assert.equal(session.check('N2', '1880 MeV').status, 'invalid');
    assert.equal(session.getState('N2').status, 'unanswered');
    assert.equal(session.getProgress().answered, 0);
  },
  'retrying keeps the same numbers and clears only that question'() {
    const session = new PracticeSession({ mode: 'random', studentNumber: 9, seed: 31 });
    const before = session.getQuestion('N3');
    session.check('N3', '1');
    session.check('C1', 'a');
    session.retry('N3');
    assert.equal(session.getState('N3').status, 'unanswered');
    assert.notEqual(session.getState('C1').status, 'unanswered');
    assert.equal(session.getQuestion('N3'), before, 'the question object does not change');
  },
  'unknown question ids are rejected'() {
    const session = new PracticeSession();
    for (const call of [() => session.getQuestion('Q1'), () => session.check('Q1', 'a'), () => session.retry('Q1'), () => session.getState('Q1')]) {
      assertThrows(call, RangeError, 'unknown id');
    }
  },
  'answering every question correctly (standard and random) reaches 20 of 20'() {
    for (const options of [{ mode: 'standard' }, { mode: 'random', studentNumber: 12, seed: 2024 }]) {
      const session = new PracticeSession(options);
      for (const question of session.questions) assert.equal(session.check(question.id, correctAnswer(question)).status, 'correct', question.id);
      assert.equal(session.getProgress().correct, 20);
    }
  }
});

await run('Exam paper — 3 concept + 2 calculation questions', {
  'the exam has the 5 questions of the directive: 3 multiple choice then 2 numeric, all different'() {
    for (const r of [1, 7, 20, 40]) {
      for (const seed of SEEDS) {
        const paper = buildExamPaper({ studentNumber: r, seed });
        assert.equal(paper.length, APP_CONFIG.exam.totalQuestions);
        assert.deepEqual(paper.map((q) => q.kind), ['concept', 'concept', 'concept', 'calculation', 'calculation']);
        assert.deepEqual(paper.map((q) => q.type), ['choice', 'choice', 'choice', 'numeric', 'numeric']);
        assert.equal(new Set(paper.map((q) => q.id)).size, 5, 'no question is repeated');
        assert.ok(paper.every((q) => q.mode === 'random'), 'the exam always uses randomised numbers');
      }
    }
  },
  'the paper is fixed by (student number, seed) and varies between seeds'() {
    assert.deepEqual(buildExamPaper({ studentNumber: 7, seed: 12345 }), buildExamPaper({ studentNumber: 7, seed: 12345 }));
    const selections = new Set(SEEDS.map((seed) => buildExamPaper({ studentNumber: 7, seed }).map((q) => q.id).join('-')));
    assert.ok(selections.size >= 3, `different seeds pick different questions (got ${selections.size})`);
  }
});

await run('Exam rules — EXAM01 metadata and identity', {
  'the pass mark and the points come from the shared config'() {
    assert.equal(APP_CONFIG.exam.scorePerQuestion, 2);
    assert.equal(APP_CONFIG.exam.passingScore, 6);
    assert.equal(APP_CONFIG.exam.maxScore, APP_CONFIG.exam.totalQuestions * APP_CONFIG.exam.scorePerQuestion);
  },
  'concept 60% / calculation 40% as stated on the start screen'() {
    assert.equal(EXAM_RULES.conceptPercent, 60);
    assert.equal(EXAM_RULES.calculationPercent, 40);
    assert.equal(EXAM_RULES.conceptQuestions + EXAM_RULES.calculationQuestions, EXAM_RULES.questionCount);
  },
  'start rejects bad identity (listing each field) and starts no clock'() {
    let thrown;
    try {
      TimedAssessment.start({ learner: { fullName: '', classroom: '', studentNumber: '0' }, seed: 1, now: T0 });
    } catch (err) {
      thrown = err;
    }
    assert.ok(thrown instanceof AssessmentInputError);
    assert.deepEqual(Object.keys(thrown.errors).sort(), ['classroom', 'fullName', 'studentNumber']);
    assertThrows(() => TimedAssessment.start({ learner: LEARNER, seed: 1.5, now: T0 }), TypeError, 'bad seed');
    assertThrows(() => TimedAssessment.start({ learner: LEARNER, seed: 1, now: NaN }), TypeError, 'bad clock');
  },
  'the rules are exactly the ones in the directive'() {
    assert.equal(EXAM_RULES.id, 'EXAM01');
    assert.equal(EXAM_RULES.questionCount, 5);
    assert.equal(EXAM_RULES.pointsPerQuestion, 2);
    assert.equal(EXAM_RULES.totalScore, 10);
    assert.equal(EXAM_RULES.durationMinutes, 15);
    assert.equal(EXAM_RULES.timeLimitSeconds, 900);
    assert.equal(EXAM_RULES.passingScore, 6);
    assert.equal(EXAM_RULES.passingPercent, 60);
    assert.equal(EXAM_RULES.tolerancePercent, 3);
    assert.ok(Object.isFrozen(EXAM_RULES));
    assert.ok(EXAM_RULES.contentScopeTh.length >= 4);
    assert.equal(EXAM_RULES.unitTh, '20.5');
    assert.match(EXAM_RULES.subtitleTh, /20\.5 ฟิสิกส์อนุภาค/);
    assert.doesNotMatch(JSON.stringify(EXAM_RULES), /20\.[1-4]|ยึดเหนี่ยว|กัมมันตภาพรังสี$/);
  }
});

await run('Exam — start, timing and scoring', {
  'a started attempt has 5 questions, a 900 s limit and normalised identity'() {
    const exam = TimedAssessment.start({ learner: LEARNER, seed: 12345, now: T0 });
    assert.equal(exam.questions.length, 5);
    assert.equal(exam.timeLimitSeconds, 900);
    assert.equal(exam.isInProgress, true);
    assert.deepEqual({ ...exam.learner }, { fullName: 'สมชาย ใจดี', classroom: 'ม.6/1', studentNumber: 7 });
    assert.equal(exam.examCode, formatAttemptCode(12345));
    assert.equal(exam.getResult(), null, 'no result while in progress');
    assert.throws(() => exam.toResultRecord(), /not been submitted/);
  },
  'remaining time is derived from the start time: it counts down, never up, and is capped at 15 minutes'() {
    const exam = TimedAssessment.start({ learner: LEARNER, seed: 1, now: T0 });
    assert.equal(exam.remainingSeconds(T0), 900);
    assert.equal(exam.remainingSeconds(T0 + 5 * MINUTE), 600);
    assert.equal(exam.remainingSeconds(T0 + 5 * MINUTE + 500), 600, 'a part-second still counts as a second left');
    assert.equal(exam.remainingSeconds(T0 + 15 * MINUTE - 1), 1);
    assert.equal(exam.remainingSeconds(T0 + 15 * MINUTE), 0);
    assert.equal(exam.remainingSeconds(T0 + 99 * MINUTE), 0);
    assert.equal(exam.remainingSeconds(T0 - 10 * MINUTE), 900, 'a clock moved backwards gives no extra time');
  },
  'the exam is open until the deadline and expired from the deadline on'() {
    const exam = TimedAssessment.start({ learner: LEARNER, seed: 1, now: T0 });
    assert.equal(exam.isExpired(T0 + 15 * MINUTE - 1), false);
    assert.equal(exam.isExpired(T0 + 15 * MINUTE), true);
    assert.equal(exam.autoSubmitIfExpired(T0 + 14 * MINUTE), false);
    assert.equal(exam.isInProgress, true);
  },
  'answering everything correctly scores 10 of 10 and passes; the status is "submitted"'() {
    const exam = TimedAssessment.start({ learner: LEARNER, seed: 555, now: T0 });
    for (const q of exam.questions) assert.equal(exam.setAnswer(q.id, correctAnswer(q), T0 + MINUTE), true);
    const result = exam.submit(T0 + 6 * MINUTE);
    assert.deepEqual([result.score, result.maxScore, result.passed, result.correctCount], [10, 10, true, 5]);
    assert.equal(result.status, ASSESSMENT_STATUS.SUBMITTED);
    assert.equal(result.lockReason, 'not-applicable');
    assert.equal(result.durationSeconds, 6 * 60);
    assert.equal(exam.isInProgress, false);
    assert.equal(exam.remainingSeconds(T0 + 7 * MINUTE), 0);
  },
  'the pass line is 6 of 10: three right passes, two right does not'() {
    for (const [right, score, passed] of [[2, 4, false], [3, 6, true]]) {
      const exam = TimedAssessment.start({ learner: LEARNER, seed: 777, now: T0 });
      exam.questions.forEach((q, i) => exam.setAnswer(q.id, i < right ? correctAnswer(q) : wrongAnswer(q), T0 + MINUTE));
      const result = exam.submit(T0 + 2 * MINUTE);
      assert.deepEqual([result.score, result.passed], [score, passed], `${right} right`);
    }
  },
  'an answer can be changed until submission; the last one counts; unanswered questions score 0'() {
    const exam = TimedAssessment.start({ learner: LEARNER, seed: 2, now: T0 });
    const [first, second] = exam.questions;
    exam.setAnswer(first.id, wrongAnswer(first), T0 + MINUTE);
    exam.setAnswer(first.id, correctAnswer(first), T0 + 2 * MINUTE);
    const result = exam.submit(T0 + 3 * MINUTE);
    assert.equal(result.score, 2);
    assert.equal(result.items.find((i) => i.questionId === second.id).status, 'blank');
  },
  'nothing can change after submission; submitting twice returns the same result'() {
    const exam = TimedAssessment.start({ learner: LEARNER, seed: 3, now: T0 });
    const first = exam.submit(T0 + MINUTE);
    assert.equal(exam.setAnswer(exam.questions[0].id, correctAnswer(exam.questions[0]), T0 + 2 * MINUTE), false);
    assert.deepEqual(exam.submit(T0 + 3 * MINUTE), first);
    assert.equal(first.score, 0);
  },
  'answers are cut to the maximum length and unknown questions are rejected'() {
    const exam = TimedAssessment.start({ learner: LEARNER, seed: 4, now: T0 });
    const numeric = exam.questions.find((q) => q.type === 'numeric');
    exam.setAnswer(numeric.id, '1'.repeat(500), T0 + MINUTE);
    assert.equal(exam.answers[numeric.id].length, ASSESSMENT_SETTINGS.maxAnswerLength);
    assertThrows(() => exam.setAnswer('C99', 'a', T0 + MINUTE), RangeError, 'unknown question');
  },
  'an unreadable number is reported during the exam without saying whether an answer is right'() {
    const exam = TimedAssessment.start({ learner: LEARNER, seed: 4, now: T0 });
    const [first, second] = exam.questions.filter((q) => q.type === 'numeric');
    assert.equal(exam.formatProblem(first.id), null, 'blank is not a format problem');
    exam.setAnswer(first.id, '1,717', T0 + MINUTE);
    exam.setAnswer(second.id, '12345', T0 + MINUTE);
    assert.match(exam.formatProblem(first.id), /จุลภาค/);
    assert.equal(exam.formatProblem(second.id), null, 'a readable wrong answer is not reported');
    assert.deepEqual(exam.unreadableQuestionNumbers(), [exam.questions.indexOf(first) + 1]);
    assertThrows(() => exam.formatProblem('C99'), RangeError);
  },
  'time up: the attempt is auto-submitted with lockReason "timeout" and scores what was answered'() {
    const exam = TimedAssessment.start({ learner: LEARNER, seed: 888, now: T0 });
    const [a, b] = exam.questions;
    exam.setAnswer(a.id, correctAnswer(a), T0 + MINUTE);
    exam.setAnswer(b.id, correctAnswer(b), T0 + 2 * MINUTE);
    assert.equal(exam.autoSubmitIfExpired(T0 + 15 * MINUTE), true);
    const result = exam.getResult();
    assert.equal(result.status, ASSESSMENT_STATUS.AUTO_SUBMITTED);
    assert.equal(result.lockReason, 'timeout');
    assert.equal(result.score, 4);
    assert.equal(result.durationSeconds, 900);
    assert.equal(exam.autoSubmitIfExpired(T0 + 16 * MINUTE), false, 'only once');
  },
  'pressing submit or typing after the deadline is treated as a timeout, never accepted late'() {
    const late = TimedAssessment.start({ learner: LEARNER, seed: 5, now: T0 });
    const result = late.submit(T0 + 40 * MINUTE);
    assert.equal(result.status, ASSESSMENT_STATUS.AUTO_SUBMITTED);
    assert.equal(result.lockReason, 'timeout');
    assert.equal(result.durationSeconds, 900, 'the recorded time stops at the limit');

    const typing = TimedAssessment.start({ learner: LEARNER, seed: 6, now: T0 });
    assert.equal(typing.setAnswer(typing.questions[0].id, correctAnswer(typing.questions[0]), T0 + 16 * MINUTE), false);
    assert.equal(typing.isInProgress, false);
    assert.equal(typing.getResult().score, 0, 'the late answer was not stored');
  }
});

await run('Exam — recovery after refresh, close or time out', {
  'a saved session resumes with the same questions, answers and the original clock (no extra time)'() {
    const exam = TimedAssessment.start({ learner: LEARNER, seed: 31337, now: T0 });
    exam.setAnswer(exam.questions[0].id, correctAnswer(exam.questions[0]), T0 + MINUTE);
    const saved = JSON.parse(JSON.stringify(exam.toSessionRecord(T0 + MINUTE)));

    const restored = TimedAssessment.restore(saved, T0 + 14 * MINUTE);
    assert.equal(restored.ok, true);
    assert.equal(restored.expired, false);
    const resumed = restored.assessment;
    assert.deepEqual(resumed.questions, exam.questions, 'the same paper is rebuilt');
    assert.deepEqual(resumed.answers, exam.answers);
    assert.equal(resumed.remainingSeconds(T0 + 14 * MINUTE), 60, 'one minute left, not a fresh 15 minutes');
    assert.equal(resumed.recoveryAction, 'resume');
    assert.equal(resumed.attemptId, exam.attemptId);
    assert.ok(resumed.isInProgress);
  },
  'if the time ran out while the learner was away the attempt is submitted as a timeout'() {
    const exam = TimedAssessment.start({ learner: LEARNER, seed: 4242, now: T0 });
    for (const q of exam.questions.slice(0, 3)) exam.setAnswer(q.id, correctAnswer(q), T0 + MINUTE);
    const saved = JSON.parse(JSON.stringify(exam.toSessionRecord(T0 + 2 * MINUTE)));
    const restored = TimedAssessment.restore(saved, T0 + 2 * 60 * MINUTE);
    assert.equal(restored.ok, true);
    assert.equal(restored.expired, true);
    const result = restored.assessment.getResult();
    assert.equal(result.status, ASSESSMENT_STATUS.AUTO_SUBMITTED);
    assert.equal(result.lockReason, 'timeout');
    assert.equal(result.recoveryAction, 'submit-expired');
    assert.equal(result.score, 6, 'the three saved correct answers are scored');
    assert.equal(result.submittedAt, T0 + 15 * MINUTE, 'submission time is the deadline, not the time of the visit');
  },
  'records that are missing, damaged or from a different exam are rejected with a reason'() {
    const exam = TimedAssessment.start({ learner: LEARNER, seed: 99, now: T0 });
    const good = JSON.parse(JSON.stringify(exam.toSessionRecord(T0)));
    const mutations = {
      'null record': null,
      'array': [],
      'a string': 'x',
      'wrong version': { ...good, version: 2 },
      'wrong exam': { ...good, examId: 'EXAM02' },
      'edited seed': { ...good, seed: good.seed + 1 },
      'fractional seed': { ...good, seed: 1.5 },
      'edited start time (attempt id no longer matches)': { ...good, startedAt: good.startedAt + 1000 },
      'a longer time limit': { ...good, timeLimitSeconds: 9999 },
      'another question list': { ...good, questionIds: [...good.questionIds].reverse() },
      'a shorter question list': { ...good, questionIds: good.questionIds.slice(1) },
      'bad student number': { ...good, studentNumber: 99 },
      'bad name': { ...good, learner: { ...good.learner, fullName: '' } },
      'answers is not an object': { ...good, answers: [] },
      'learner is missing': { ...good, learner: null }
    };
    for (const [label, record] of Object.entries(mutations)) {
      const restored = TimedAssessment.restore(record, T0 + MINUTE);
      assert.equal(restored.ok, false, `${label} must be rejected`);
      assert.ok(restored.reasonTh.length > 5, label);
    }
    assertThrows(() => TimedAssessment.restore(good, NaN), TypeError, 'bad clock');
  },
  'answers for unknown questions are dropped and long answers are cut when a record is restored'() {
    const exam = TimedAssessment.start({ learner: LEARNER, seed: 1234, now: T0 });
    const saved = JSON.parse(JSON.stringify(exam.toSessionRecord(T0)));
    saved.answers = { [exam.questions[0].id]: 'a'.repeat(300), C99: 'b', [exam.questions[1].id]: 42 };
    const restored = TimedAssessment.restore(saved, T0 + MINUTE);
    assert.equal(restored.ok, true);
    assert.deepEqual(Object.keys(restored.assessment.answers), [exam.questions[0].id]);
    assert.equal(restored.assessment.answers[exam.questions[0].id].length, ASSESSMENT_SETTINGS.maxAnswerLength);
  },
  'the session record keeps the minimum: name, class, number and answers — nothing else personal'() {
    const exam = TimedAssessment.start({ learner: LEARNER, seed: 11, now: T0 });
    const record = exam.toSessionRecord(T0);
    assert.deepEqual(Object.keys(record.learner).sort(), ['classroom', 'fullName']);
    assert.deepEqual(Object.keys(record).sort(), [
      'answers', 'attemptId', 'examId', 'learner', 'questionIds', 'savedAt', 'seed', 'startedAt', 'studentNumber', 'timeLimitSeconds', 'version'
    ]);
  }
});

await run('Exam — saved result follows assessment-session.schema.json (local only)', {
  'a manual submission validates against the Physics Learning Standard schema'() {
    const exam = TimedAssessment.start({ learner: LEARNER, seed: 2468, now: T0 });
    exam.questions.forEach((q, i) => exam.setAnswer(q.id, i % 2 === 0 ? correctAnswer(q) : wrongAnswer(q), T0 + MINUTE));
    exam.submit(T0 + 9 * MINUTE);
    const record = exam.toResultRecord();
    assert.deepEqual(schemaErrors(record, SCHEMA), []);
    assert.equal(record.schemaVersion, '1.0.0');
    assert.equal(record.syncStatus, 'local-only', 'nothing is sent anywhere');
    assert.equal(record.status, 'submitted');
    assert.equal(record.lockReason, 'not-applicable');
    assert.equal(record.recoveryAction, 'not-applicable');
    assert.equal(record.score, 6);
    assert.equal(record.maxScore, 10);
    assert.equal(record.durationSeconds, 9 * 60);
    assert.equal(record.exam.id, 'EXAM01');
    assert.equal(record.exam.questionCount, 5);
    assert.equal(record.exam.timeLimitSeconds, 900);
    assert.equal(record.exam.unit, '20.5');
    assert.deepEqual(record.learner, { fullName: 'สมชาย ใจดี', classroom: 'ม.6/1', studentNumber: 7 });
    assert.equal(record.startedAt, new Date(T0).toISOString());
    assert.equal(record.submittedAt, new Date(T0 + 9 * MINUTE).toISOString());
    assert.ok(!('recoveredAt' in record));
  },
  'the recorded tolerance is the ±3% that was really used'() {
    for (let seed = 1; seed <= 300; seed += 1) {
      const exam = TimedAssessment.start({ learner: LEARNER, seed, now: T0 });
      exam.submit(T0 + MINUTE);
      const record = exam.toResultRecord();
      assert.ok(exam.questions.filter((q) => q.type === 'numeric').every((q) => q.tolerance === 0.03));
      assert.deepEqual(record.exam.numericalAnswerRule, { tolerance: 0.03, unitRequired: false });
      assert.deepEqual(schemaErrors(record, SCHEMA), []);
    }
  },
  'every answer entry carries the question id, value, score, max score and correctness (and the unit for numeric answers)'() {
    const exam = TimedAssessment.start({ learner: LEARNER, seed: 13579, now: T0 });
    exam.submit(T0 + MINUTE);
    const record = exam.toResultRecord();
    assert.equal(record.answers.length, 5);
    for (const [i, entry] of record.answers.entries()) {
      assert.equal(entry.questionId, exam.questions[i].id);
      assert.equal(entry.value, null, 'a blank answer is stored as null');
      assert.deepEqual([entry.score, entry.maxScore, entry.isCorrect], [0, 2, false]);
      assert.equal('unit' in entry, exam.questions[i].type === 'numeric');
    }
  },
  'a timed-out attempt recovered later is recorded as auto-submitted / timeout / submit-expired with recoveredAt'() {
    const exam = TimedAssessment.start({ learner: LEARNER, seed: 97531, now: T0 });
    const saved = JSON.parse(JSON.stringify(exam.toSessionRecord(T0 + MINUTE)));
    const { assessment } = TimedAssessment.restore(saved, T0 + 60 * MINUTE);
    const record = assessment.toResultRecord();
    assert.deepEqual(schemaErrors(record, SCHEMA), []);
    assert.deepEqual(
      [record.status, record.lockReason, record.recoveryAction, record.durationSeconds],
      ['auto-submitted', 'timeout', 'submit-expired', 900]
    );
    assert.equal(record.recoveredAt, new Date(T0 + 60 * MINUTE).toISOString());
  },
  'the record survives JSON storage unchanged'() {
    const exam = TimedAssessment.start({ learner: LEARNER, seed: 8642, now: T0 });
    exam.submit(T0 + 2 * MINUTE);
    const record = exam.toResultRecord();
    assert.deepEqual(JSON.parse(JSON.stringify(record)), record);
  },
  'saving through LocalStorageAdapter and loading back gives the same schema-valid record (no added timestamp)'() {
    const store = new Map();
    const previous = globalThis.localStorage;
    globalThis.localStorage = {
      getItem: (key) => (store.has(key) ? store.get(key) : null),
      setItem: (key, value) => store.set(key, String(value)),
      removeItem: (key) => store.delete(key)
    };
    try {
      const submitted = TimedAssessment.start({ learner: LEARNER, seed: 1357, now: T0 });
      submitted.submit(T0 + 3 * MINUTE);
      const timedOut = TimedAssessment.restore(
        JSON.parse(JSON.stringify(TimedAssessment.start({ learner: LEARNER, seed: 2468, now: T0 }).toSessionRecord(T0))),
        T0 + 60 * MINUTE
      ).assessment;
      for (const record of [submitted.toResultRecord(), timedOut.toResultRecord()]) {
        assert.equal(LocalStorageAdapter.saveExamResult(record), true);
        assert.deepEqual([...store.keys()], [APP_CONFIG.storageKeys.examResult]);
        assert.deepEqual(schemaErrors(JSON.parse(store.get(APP_CONFIG.storageKeys.examResult)), SCHEMA), [], 'stored record');
        const loaded = LocalStorageAdapter.loadExamResult();
        assert.deepEqual(schemaErrors(loaded, SCHEMA), [], 'loaded record');
        assert.deepEqual(loaded, record);
        assert.ok(!('timestamp' in loaded));
      }
    } finally {
      if (previous === undefined) delete globalThis.localStorage;
      else globalThis.localStorage = previous;
    }
  }
});
