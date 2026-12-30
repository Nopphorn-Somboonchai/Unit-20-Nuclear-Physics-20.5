/**
 * @file pet-explorer.js
 * @description Application Service for SIM03 — the principle of PET in two dimensions. Annihilations
 * happen at one hidden point; each gives a line between two opposite detectors. The learner marks
 * where the lines cross, then reveals the point. Directions come from a seeded generator, so the same
 * seed always gives the same picture. No DOM, Canvas or storage code.
 */

import { distance, photonPair } from '../physics/pet-geometry.js';
import { createSeededRandom, hashSeed } from '../utils/seeded-random.js';

export const MAX_ANNIHILATIONS = 60;
/** Two lines are needed before they can cross. */
export const MIN_LINES_TO_REVEAL = 2;
/** A guess within this distance (in ring radii) counts as right. */
export const HIT_DISTANCE = 0.08;
const FIRST_SEED = 1;

/** The hidden point of a seed: 0.2 to 0.7 of the ring radius from the centre. */
function sourceOf(seed) {
  const random = createSeededRandom(hashSeed(seed, 'pet-source', 0));
  const radius = 0.2 + 0.5 * random();
  const angle = 2 * Math.PI * random();
  return Object.freeze({ x: radius * Math.cos(angle), y: radius * Math.sin(angle) });
}

/** Line number `index` of a seed; it does not depend on how many lines are shown. */
function lineOf(seed, index) {
  const random = createSeededRandom(hashSeed(seed, 'pet-line', index));
  return photonPair(sourceOf(seed), Math.PI * random());
}

const percent = (value) => `ร้อยละ ${Math.round(value * 100)}`;

function buildSnapshot({ seed, count, guess, revealed }) {
  const source = sourceOf(seed);
  const error = revealed ? distance(guess, source) : null;
  const hit = revealed && error <= HIT_DISTANCE;
  return Object.freeze({
    round: seed,
    count,
    lines: Object.freeze(Array.from({ length: count }, (_, i) => lineOf(seed, i))),
    guess,
    revealed,
    /** The hidden point is only handed out after it has been revealed. */
    source: revealed ? source : null,
    canReveal: count >= MIN_LINES_TO_REVEAL && !revealed,
    canAdd: count < MAX_ANNIHILATIONS,
    hit,
    text: Object.freeze({
      count: `${count} ครั้ง`,
      photons: `${2 * count} โฟตอน`,
      error: revealed ? `${percent(error)} ของรัศมีวงแหวน` : 'ยังไม่เฉลย',
      result: !revealed ? 'ยังไม่เฉลย' : hit ? 'ตรงตำแหน่ง' : 'ยังคลาดเคลื่อน'
    }),
    summaryTh: count === 0
      ? 'ยังไม่มีการประลัย กดเพิ่มการประลัยเพื่อดูแนวของหัววัดคู่แรก'
      : count === 1
        ? 'มี 1 แนว ทราบเพียงว่าตำแหน่งอยู่ที่ใดที่หนึ่งบนแนวนี้ ต้องมีอย่างน้อย 2 แนวจึงมีจุดตัด'
        : !revealed
          ? `มี ${count} แนว ทุกแนวตัดกันที่จุดเดียว เลื่อนเครื่องหมายไปที่จุดตัดแล้วกดเฉลย`
          : `ตำแหน่งที่ประลัยอยู่ที่จุดตัดของทั้ง ${count} แนว เครื่องหมายของคุณห่างจากตำแหน่งจริง${percent(error)} ของรัศมีวงแหวน ${hit ? 'ถือว่าตรงตำแหน่ง' : 'ลองจุดใหม่อีกครั้ง'}`
  });
}

const start = (seed) => ({ seed, count: 0, guess: Object.freeze({ x: 0, y: 0 }), revealed: false });

/** SIM03 orchestrator. */
export class PetExplorer {
  constructor({ plotter = null, onUpdate = null } = {}) {
    this.plotter = plotter;
    this.onUpdate = onUpdate;
    this._apply(start(FIRST_SEED));
  }

  /** @param {number} [amount=1] - Annihilations to add; the total stops at MAX_ANNIHILATIONS. */
  add(amount = 1) {
    if (!Number.isInteger(amount) || amount < 1) throw new RangeError('amount must be a positive integer');
    this._apply({ ...this.state, count: Math.min(MAX_ANNIHILATIONS, this.state.count + amount) });
  }

  /** Move the learner's marker; a point outside the ring is pulled back to just inside it. */
  setGuess({ x, y }) {
    if (!Number.isFinite(x) || !Number.isFinite(y)) throw new TypeError('the guess needs finite x and y');
    if (this.state.revealed) return;
    const size = Math.hypot(x, y);
    const scale = size > 0.95 ? 0.95 / size : 1;
    this._apply({ ...this.state, guess: Object.freeze({ x: x * scale, y: y * scale }) });
  }

  reveal() {
    if (this.snapshot.canReveal) this._apply({ ...this.state, revealed: true });
  }

  /** A new hidden point. */
  nextRound() {
    this._apply(start(this.state.seed + 1));
  }

  reset() {
    this._apply(start(FIRST_SEED));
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
