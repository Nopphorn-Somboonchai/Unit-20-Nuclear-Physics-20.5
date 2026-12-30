/**
 * @file particle-explorer.js
 * @description Application Service for INFO01 — the 17 elementary particles: group, charge, mass and
 * forces, with a logarithmic mass scale. A neutrino has only an upper limit, so it gets no bar; the
 * photon and the gluon have no mass. No DOM, Canvas or storage code.
 */

import { ELEMENTARY_PARTICLES, FORCES, GROUPS, getParticle, massOf } from '../physics/particle-data.js';
import { massKgFromMeV } from '../physics/annihilation.js';
import { formatSignificant } from '../utils/format.js';
import { chargeText } from './charge-format.js';

/** The logarithmic axis runs from 10^minLog to 10^maxLog MeV/c². */
export const AXIS = Object.freeze({ minLog: -1, maxLog: 6 });
export const DEFAULT_PARTICLE_ID = 'e';

export const PARTICLE_CHOICES = Object.freeze(ELEMENTARY_PARTICLES.map((item) => Object.freeze({
  id: item.id, group: item.group, symbol: item.symbol, nameTh: item.nameTh
})));

export const axisFraction = (massMeV) => (Math.log10(massMeV) - AXIS.minLog) / (AXIS.maxLog - AXIS.minLog);

const BARS = Object.freeze(ELEMENTARY_PARTICLES.map((item) => Object.freeze({
  id: item.id, group: item.group, symbol: item.symbol,
  fraction: item.massMeV > 0 ? axisFraction(item.massMeV) : null,
  valueText: item.massLimitMeV !== null ? 'ขีดจำกัดบน' : item.massMeV === 0 ? 'มวล 0' : item.massLabel.replace('/c²', '')
})));

function forcesText(item) {
  if (item.carries) return `เป็นสื่อของ${FORCES[item.carries].nameTh}`;
  if (item.group === 'higgs') return 'เกี่ยวข้องกับการทำให้อนุภาคมูลฐานมีมวล';
  return item.feels.map((id) => FORCES[id].nameTh).join(', ');
}

function buildSnapshot({ particleId }) {
  const item = getParticle(particleId);
  const { groupTh, nameTh: subgroupTh } = GROUPS[item.group];
  const measured = item.massMeV !== null && item.massMeV > 0;
  const charge = item.bothSigns ? `${chargeText(item.chargeThirds)} หรือ ${chargeText(-item.chargeThirds)}` : chargeText(item.chargeThirds);
  return Object.freeze({
    particleId,
    bars: BARS,
    text: Object.freeze({
      name: `${item.nameTh} (${item.symbol})`,
      group: groupTh === subgroupTh ? groupTh : `${groupTh}: ${subgroupTh}`,
      charge,
      mass: item.massLabel,
      massKg: measured ? `${formatSignificant(massKgFromMeV(item.massMeV), 3)} kg` : item.massMeV === 0 ? '0' : 'ยังวัดไม่ได้',
      ratio: measured ? `${formatSignificant(item.massMeV / massOf('e'), 3)} เท่า` : item.massMeV === 0 ? 'ไม่มีมวล' : 'ยังวัดไม่ได้',
      forces: forcesText(item),
      source: item.source
    }),
    summaryTh: `${item.nameTh} เป็น${groupTh}${groupTh === subgroupTh ? '' : `กลุ่ม${subgroupTh}`} ประจุ ${charge} มวล ${item.massLabel} ` +
      (item.group === 'quark' || item.group === 'lepton' ? `รับรู้${forcesText(item)}` : forcesText(item))
  });
}

/** INFO01 orchestrator. */
export class ParticleExplorer {
  constructor({ plotter = null, onUpdate = null } = {}) {
    this.plotter = plotter;
    this.onUpdate = onUpdate;
    this._apply({ particleId: DEFAULT_PARTICLE_ID });
  }

  /** @param {string} particleId - An id of `PARTICLE_CHOICES`. */
  select(particleId) {
    if (!PARTICLE_CHOICES.some((choice) => choice.id === particleId)) throw new RangeError(`Unknown particle: "${String(particleId)}"`);
    this._apply({ particleId });
  }

  reset() {
    this._apply({ particleId: DEFAULT_PARTICLE_ID });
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
