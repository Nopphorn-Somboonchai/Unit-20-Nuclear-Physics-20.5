/**
 * @file particle-plotter.js
 * @description Canvas 2D plotter for INFO01: the mass of the 17 particles as horizontal bars on a
 * logarithmic scale. It only DRAWS the snapshot of `src/application/particle-explorer.js`. A neutrino
 * has only an upper limit and the photon and gluon have no mass, so these get words instead of a bar.
 */

import { COLORS, FONT_MONO, FONT_UI, GROUP_COLORS, drawPanel } from './plot-style.js';

const DECADES = Object.freeze(['0.1', '1', '10', '100', '1 GeV', '10 GeV', '100 GeV', '1000 GeV']);

export class ParticlePlotter {
  /** @param {import('./canvas-renderer.js').CanvasRenderer} renderer */
  constructor(renderer) {
    this.r = renderer;
  }

  render(snapshot) {
    const { width, height } = this.r;
    const compact = width < 480;
    const pad = drawPanel(this.r, 'มวล (MeV/c²) สเกลลอการิทึม');
    const left = pad + 40;
    const right = width - pad - (compact ? 78 : 96);
    const top = pad + 32;
    const bottom = height - pad - 24;

    const every = compact ? 3 : 1;
    DECADES.forEach((label, i) => {
      const x = left + ((right - left) * i) / (DECADES.length - 1);
      this.r.drawLine(x, top, x, bottom, 'rgba(148, 163, 184, 0.18)', 1);
      if (i % every === 0) this.r.drawLabel(label, x, bottom + 12, { font: `${compact ? 9 : 10}px ${FONT_MONO}`, color: COLORS.tick });
    });

    const slot = (bottom - top) / snapshot.bars.length;
    snapshot.bars.forEach((bar, i) => {
      const y = top + i * slot + slot / 2;
      const chosen = bar.id === snapshot.particleId;
      const bold = chosen ? 'bold ' : '';
      const length = bar.fraction === null ? 0 : bar.fraction * (right - left);
      const thickness = Math.min(15, slot * 0.7);
      if (length > 0) this.r.drawRoundedRect(left, y - thickness / 2, length, thickness, 3, { fill: GROUP_COLORS[bar.group], stroke: chosen ? COLORS.light : null, lineWidth: 2.5 });
      this.r.drawLabel(bar.symbol, left - 8, y, { font: `${bold}${compact ? 12 : 13}px ${FONT_MONO}`, color: chosen ? COLORS.selected : COLORS.axis, align: 'right' });
      this.r.drawLabel(bar.valueText, left + length + 6, y, { font: `${bold}${compact ? 10 : 11}px ${FONT_UI}`, color: chosen ? COLORS.selected : COLORS.tick, align: 'left' });
    });
    this.r.drawLine(left, top, left, bottom, COLORS.axis, 1.2);
  }
}
