/**
 * @file quark-plotter.js
 * @description Canvas 2D plotter for SIM01: the quarks and antiquarks of the snapshot, the gluon
 * exchange between them as dashed lines, and the charge of each. It only DRAWS the snapshot of
 * `src/application/quark-explorer.js`. The drawing is not to scale.
 */

import { COLORS, FONT_MONO, FONT_UI, drawDisc, drawPanel, drawQuark } from './plot-style.js';

export class QuarkPlotter {
  /** @param {import('./canvas-renderer.js').CanvasRenderer} renderer */
  constructor(renderer) {
    this.r = renderer;
  }

  render(snapshot) {
    const { width, height } = this.r;
    drawPanel(this.r, 'ควาร์กภายในอนุภาค (ไม่ตรงสเกล)');
    const cx = width / 2;
    const cy = height / 2 - 8;
    const big = Math.min(width * 0.36, height * 0.34);
    const radius = big * 0.25;
    const three = snapshot.quarks.length === 3;
    const places = three
      ? [[0, -0.46], [-0.46, 0.34], [0.46, 0.34]].map(([x, y]) => [cx + x * big, cy + y * big])
      : [[cx - big * 0.45, cy], [cx + big * 0.45, cy]];

    drawDisc(this.r, cx, cy, big, COLORS.body, { stroke: snapshot.missionDone ? COLORS.gluon : COLORS.bodyBorder, lineWidth: snapshot.missionDone ? 4 : 2 });
    places.forEach(([x, y], i) => {
      const [nx, ny] = places[(i + 1) % places.length];
      if (three || i === 0) this.r.drawLine(x, y, nx, ny, COLORS.gluon, 2.5, [6, 5]);
    });
    snapshot.quarks.forEach((quark, i) => {
      const [x, y] = places[i];
      drawQuark(this.r, x, y, radius, quark.flavour, { anti: quark.anti });
      this.r.drawLabel(quark.chargeText, x, y + radius + 12, { font: `bold 12px ${FONT_MONO}`, color: COLORS.light, bgColor: COLORS.panel });
    });
    this.r.drawLabel(snapshot.text.name, cx, height - 46, { font: `bold 15px ${FONT_UI}`, color: snapshot.hadron ? COLORS.selected : COLORS.tick });
    this.r.drawLabel(`ประจุรวม ${snapshot.text.charge}`, cx, height - 26, { font: `bold 13px ${FONT_UI}`, color: COLORS.axis });
  }
}
