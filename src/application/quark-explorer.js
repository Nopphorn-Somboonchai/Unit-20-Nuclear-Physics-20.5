/**
 * @file quark-explorer.js
 * @description Application Service for SIM01 — building a particle from quarks and antiquarks: the
 * charge sum term by term, and the name when the textbook describes that particle. No DOM, Canvas or
 * storage code; charges and names come from `src/physics/quark-model.js`.
 */

import { getParticle } from '../physics/particle-data.js';
import { identifyHadron, quarkChargeThirds, totalCharge } from '../physics/quark-model.js';
import { chargeLatex, chargeText } from './charge-format.js';

/** Flavours offered in each slot: the three quarks of the original proposal. */
export const FLAVOUR_CHOICES = Object.freeze(['u', 'd', 's'].map((id) => Object.freeze({
  id, labelTh: `${getParticle(id).nameTh.replace('ควาร์ก', '')} (${id})`
})));

/** The three ways to combine; `anti` tells which slots hold antiquarks. */
export const MODES = Object.freeze({
  quarks: Object.freeze({ id: 'quarks', labelTh: '3 ควาร์ก', anti: Object.freeze([false, false, false]) }),
  antiquarks: Object.freeze({ id: 'antiquarks', labelTh: '3 แอนติควาร์ก', anti: Object.freeze([true, true, true]) }),
  pair: Object.freeze({ id: 'pair', labelTh: 'ควาร์ก + แอนติควาร์ก', anti: Object.freeze([false, true]) })
});

const INITIAL = Object.freeze({ modeId: 'quarks', slots: Object.freeze(['u', 'd', 'd']) });
const kindTh = (anti) => (anti ? 'แอนติควาร์ก' : 'ควาร์ก');

function buildSnapshot({ modeId, slots }) {
  const mode = MODES[modeId];
  const constituents = mode.anti.map((anti, i) => ({ flavour: slots[i], anti }));
  const thirds = totalCharge(constituents);
  const hadron = identifyHadron(constituents);
  const quarks = constituents.map((item) => {
    const own = quarkChargeThirds(item);
    return Object.freeze({ ...item, chargeThirds: own, chargeText: chargeText(own) });
  });
  const listTh = quarks.map((item) => `${kindTh(item.anti)}${getParticle(item.flavour).nameTh.replace('ควาร์ก', '')}`).join(' + ');
  const sumText = `${quarks.map((item) => `(${chargeText(item.chargeThirds)})`).join(' + ')} = ${chargeText(thirds)}`;
  const missionDone = hadron?.id === 'proton';
  const symbols = quarks.map((item) => (item.anti ? `\\bar{\\text{${item.flavour}}}` : `\\text{${item.flavour}}`)).join('');
  return Object.freeze({
    modeId,
    slots: Object.freeze([...slots]),
    slotKinds: Object.freeze(mode.anti.map(kindTh)),
    quarks: Object.freeze(quarks),
    hadron,
    missionDone,
    chargeThirds: thirds,
    equationLatex: `${symbols}:\\quad ${quarks.map((item) => `\\left(${chargeLatex(item.chargeThirds)}\\right)`).join(' + ')} = ${chargeLatex(thirds)}`,
    text: Object.freeze({
      name: hadron ? hadron.nameTh : 'หนังสือไม่ได้กล่าวถึง',
      content: listTh,
      charge: chargeText(thirds),
      mission: missionDone ? 'สำเร็จ: ได้โปรตอน (uud)' : 'ยังไม่สำเร็จ'
    }),
    summaryTh: `${listTh} ประจุรวม ${sumText} ` +
      (hadron ? `คือ${hadron.nameTh}` : 'หนังสือเรียนไม่ได้กล่าวถึงอนุภาคที่ประกอบด้วยชุดนี้ จึงแสดงเฉพาะประจุ') +
      (missionDone ? ' ภารกิจสำเร็จ' : '')
  });
}

/** SIM01 orchestrator. */
export class QuarkExplorer {
  constructor({ plotter = null, onUpdate = null } = {}) {
    this.plotter = plotter;
    this.onUpdate = onUpdate;
    this._apply(INITIAL);
  }

  /** @param {'quarks'|'antiquarks'|'pair'} modeId */
  setMode(modeId) {
    if (!Object.hasOwn(MODES, modeId)) throw new RangeError(`Unknown mode: "${String(modeId)}"`);
    this._apply({ ...this.state, modeId });
  }

  /** Put a flavour into one slot. The third slot keeps its flavour while the pair mode hides it. */
  setSlot(index, flavour) {
    if (!FLAVOUR_CHOICES.some((choice) => choice.id === flavour)) throw new RangeError(`Unknown flavour: "${String(flavour)}"`);
    if (!Number.isInteger(index) || index < 0 || index >= MODES[this.state.modeId].anti.length) throw new RangeError(`Unknown slot: ${String(index)}`);
    this._apply({ ...this.state, slots: this.state.slots.map((old, i) => (i === index ? flavour : old)) });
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
