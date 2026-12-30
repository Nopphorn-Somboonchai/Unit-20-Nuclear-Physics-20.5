/**
 * @file beta-explorer.js
 * @description Application Service for SIM02 — beta-minus decay step by step, seen at the level of the
 * quarks of one neutron or at the level of the nucleus carbon-14. The total charge is shown at every
 * step. No DOM, Canvas or storage code; the steps come from `src/physics/quark-model.js`.
 */

import { elementOf } from '../physics/element-symbols.js';
import { BETA_STEP_COUNT, betaDecayStep, nucleusAtBetaStep } from '../physics/quark-model.js';
import { chargeText } from './charge-format.js';
import { nucleusLatex } from './nuclide-format.js';

export const VIEWS = Object.freeze({
  quark: Object.freeze({ id: 'quark', labelTh: 'ระดับควาร์ก' }),
  nucleus: Object.freeze({ id: 'nucleus', labelTh: 'ระดับนิวเคลียส (C-14)' })
});

const PARENT = Object.freeze({ A: 14, Z: 6 });
const INITIAL = Object.freeze({ view: 'quark', step: 0 });

const OTHERS = Object.freeze({
  'W-': Object.freeze({ nameTh: 'ดับเบิลยูโบซอนลบ', latex: '\\text{W}^-', symbol: 'W⁻' }),
  'e-': Object.freeze({ nameTh: 'อิเล็กตรอน', latex: '\\text{e}^-', symbol: 'e⁻' }),
  'anti-nu-e': Object.freeze({ nameTh: 'อิเล็กตรอนแอนตินิวทริโน', latex: '\\bar{\\nu}_{\\text{e}}', symbol: 'ν̄e' })
});

const EVENTS = Object.freeze([
  Object.freeze({ quark: 'นิวตรอนประกอบด้วยควาร์กอัพ 1 ตัว และควาร์กดาวน์ 2 ตัว', nucleus: 'คาร์บอน-14 มีโปรตอน 6 ตัว และนิวตรอน 8 ตัว' }),
  Object.freeze({
    quark: 'แรงอ่อนทำให้ควาร์กดาวน์ 1 ตัวเปลี่ยนเป็นควาร์กอัพ และปล่อยดับเบิลยูโบซอนลบ นิวตรอนจึงกลายเป็นโปรตอน',
    nucleus: 'นิวตรอน 1 ตัวเปลี่ยนเป็นโปรตอน นิวเคลียสจึงกลายเป็นไนโตรเจน-14 และมีดับเบิลยูโบซอนลบออกมา'
  }),
  Object.freeze({
    quark: 'ดับเบิลยูโบซอนลบสลายเป็นอิเล็กตรอนและอิเล็กตรอนแอนตินิวทริโน',
    nucleus: 'ดับเบิลยูโบซอนลบสลายเป็นอิเล็กตรอน (รังสีบีตา) และอิเล็กตรอนแอนตินิวทริโน'
  })
]);

/** What one step shows: the main object, its charge, the other particles and the total. */
function describe(view, index) {
  if (view === 'quark') {
    const step = betaDecayStep(index);
    return {
      quarks: step.quarks, nucleus: null, others: step.others, mainThirds: step.quarkThirds, totalThirds: step.totalThirds,
      nameTh: step.quarkThirds === 0 ? 'นิวตรอน' : 'โปรตอน',
      mainLatex: `\\text{${step.quarks.join('')}}`, content: step.quarks.join(' ')
    };
  }
  const nucleus = nucleusAtBetaStep(index, PARENT);
  return {
    quarks: null, nucleus, others: nucleus.others, mainThirds: nucleus.Z * 3, totalThirds: nucleus.totalCharge * 3,
    nameTh: `${elementOf(nucleus.Z).nameTh}-${nucleus.A}`,
    mainLatex: nucleusLatex(nucleus), content: `โปรตอน ${nucleus.Z} นิวตรอน ${nucleus.N}`
  };
}

function buildSnapshot({ view, step }) {
  const now = describe(view, step);
  const start = describe(view, 0);
  const others = now.others.map((item) => Object.freeze({ ...item, ...OTHERS[item.id] }));
  const terms = [now.mainThirds, ...others.map((item) => item.chargeThirds)];
  const sum = terms.length === 1 ? chargeText(now.totalThirds) : `${terms.map((t) => `(${chargeText(t)})`).join(' + ')} = ${chargeText(now.totalThirds)}`;
  const eventTh = EVENTS[step][view];
  return Object.freeze({
    view,
    step,
    isFirst: step === 0,
    isLast: step === BETA_STEP_COUNT - 1,
    quarks: now.quarks,
    /** Index of the quark that has changed, or null before the change. */
    changedQuark: view === 'quark' && step > 0 ? start.quarks.findIndex((flavour, i) => flavour !== now.quarks[i]) : null,
    nucleus: now.nucleus,
    nameTh: now.nameTh,
    others: Object.freeze(others),
    totalThirds: now.totalThirds,
    equationLatex: step === 0 ? now.mainLatex : `${start.mainLatex} \\rightarrow ${[now.mainLatex, ...others.map((item) => item.latex)].join(' + ')}`,
    text: Object.freeze({
      step: `${step + 1} จาก ${BETA_STEP_COUNT}`,
      name: now.nameTh,
      content: now.content,
      others: others.length === 0 ? 'ยังไม่มี' : others.map((item) => item.nameTh).join(' และ '),
      total: sum
    }),
    summaryTh: `ขั้นที่ ${step + 1} จาก ${BETA_STEP_COUNT}: ${eventTh} ประจุรวม ${chargeText(now.totalThirds)} เท่ากันทุกขั้น`
  });
}

/** SIM02 orchestrator. */
export class BetaExplorer {
  constructor({ plotter = null, onUpdate = null } = {}) {
    this.plotter = plotter;
    this.onUpdate = onUpdate;
    this._apply(INITIAL);
  }

  /** @param {'quark'|'nucleus'} view - The step stays the same. */
  setView(view) {
    if (!Object.hasOwn(VIEWS, view)) throw new RangeError(`Unknown view: "${String(view)}"`);
    this._apply({ ...this.state, view });
  }

  next() {
    if (this.state.step < BETA_STEP_COUNT - 1) this._apply({ ...this.state, step: this.state.step + 1 });
  }

  previous() {
    if (this.state.step > 0) this._apply({ ...this.state, step: this.state.step - 1 });
  }

  reset() {
    this._apply(INITIAL);
  }

  getSnapshot() {
    return this.snapshot;
  }

  render() {
    this.plotter?.render?.(this.snapshot);
  }

  /** @private */
  _apply(state) {
    this.snapshot = buildSnapshot(state);
    this.state = state;
    this.render();
    this.onUpdate?.(this.snapshot);
  }
}
