/**
 * @file pet-plotter.js
 * @description Canvas 2D plotter for SIM03: the detector ring, the line of every photon pair, the
 * learner's marker and, after the reveal, the annihilation point. It only DRAWS the snapshot of
 * `src/application/pet-explorer.js`; `toRing` turns a canvas position into ring coordinates.
 */

import { COLORS, FONT_UI, drawDisc, drawPanel } from './plot-style.js';

const DETECTORS = 36;

export class PetPlotter {
  /** @param {import('./canvas-renderer.js').CanvasRenderer} renderer */
  constructor(renderer) {
    this.r = renderer;
  }

  /** @private The y axis of the ring points up, that of the canvas points down. */
  _frame() {
    const { width, height } = this.r;
    return { cx: width / 2, cy: height / 2 + 8, radius: Math.min(width, height - 60) / 2 - 24 };
  }

  toRing(px, py) {
    const { cx, cy, radius } = this._frame();
    return { x: (px - cx) / radius, y: (cy - py) / radius };
  }

  render(snapshot) {
    drawPanel(this.r, 'วงแหวนหัววัด มองตามแนวแกน');
    const { cx, cy, radius } = this._frame();
    const at = ({ x, y }) => [cx + x * radius, cy - y * radius];
    drawDisc(this.r, cx, cy, radius, COLORS.background, { stroke: COLORS.bodyBorder, lineWidth: 1 });

    const hit = new Set();
    for (const { a, b } of snapshot.lines) {
      this.r.drawLine(...at(a), ...at(b), COLORS.photon, snapshot.count > 20 ? 1 : 1.6);
      for (const end of [a, b]) hit.add(((Math.round((Math.atan2(end.y, end.x) / (2 * Math.PI)) * DETECTORS) % DETECTORS) + DETECTORS) % DETECTORS);
    }
    for (let i = 0; i < DETECTORS; i += 1) {
      const angle = (2 * Math.PI * i) / DETECTORS;
      const [x, y] = [cx + (radius + 10) * Math.cos(angle), cy - (radius + 10) * Math.sin(angle)];
      drawDisc(this.r, x, y, Math.min(7, radius * 0.06), hit.has(i) ? COLORS.photon : COLORS.body, { stroke: COLORS.tick, lineWidth: 1 });
    }

    if (snapshot.revealed) {
      const [x, y] = at(snapshot.source);
      drawDisc(this.r, x, y, 8, COLORS.source, { stroke: COLORS.light, lineWidth: 2 });
      this.r.drawLabel('ตำแหน่งจริง', x, y - 20, { font: `bold 12px ${FONT_UI}`, color: COLORS.light, bgColor: COLORS.panel });
    }
    const [gx, gy] = at(snapshot.guess);
    this.r.drawLine(gx - 13, gy, gx + 13, gy, COLORS.selected, 3);
    this.r.drawLine(gx, gy - 13, gx, gy + 13, COLORS.selected, 3);
    this.r.drawLabel('เครื่องหมายของคุณ', gx, gy + 24, { font: `bold 12px ${FONT_UI}`, color: COLORS.selected, bgColor: COLORS.panel });
  }
}
