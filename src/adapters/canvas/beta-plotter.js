/**
 * @file beta-plotter.js
 * @description Canvas 2D plotter for SIM02: the neutron or nucleus at the current step and the particles
 * that leave it. It only DRAWS the snapshot of `src/application/beta-explorer.js`. Not to scale.
 */

import { COLORS, FONT_MONO, FONT_UI, drawDisc, drawPanel, drawQuark } from './plot-style.js';

const PARTICLES = Object.freeze({ 'W-': '#f472b6', 'e-': '#7dd3fc', 'anti-nu-e': '#a3e635' });
const PROTON = '#f87171';
const NEUTRON = '#94a3b8';

export class BetaPlotter {
  /** @param {import('./canvas-renderer.js').CanvasRenderer} renderer */
  constructor(renderer) {
    this.r = renderer;
  }

  render(snapshot) {
    const { width, height } = this.r;
    drawPanel(this.r, snapshot.view === 'quark' ? 'ควาร์กในนิวคลีออน (ไม่ตรงสเกล)' : 'นิวเคลียส (ไม่ตรงสเกล)');
    const cx = width * 0.33;
    const cy = height * 0.5;
    const big = Math.min(width * 0.26, height * 0.27);
    if (snapshot.quarks) this._drawNucleon(snapshot, cx, cy, big);
    else this._drawNucleus(snapshot.nucleus, cx, cy, big);

    this.r.drawLabel(snapshot.nameTh, cx, cy + big + 22, { font: `bold 15px ${FONT_UI}`, color: COLORS.selected });
    this.r.drawLabel(snapshot.text.content, cx, cy + big + 42, { font: `12px ${FONT_UI}`, color: COLORS.axis });

    // One particle leaves in the middle; two leave above and below.
    const angles = snapshot.others.length === 1 ? [0] : [-0.55, 0.55];
    snapshot.others.forEach((item, i) => {
      const from = [cx + big * 1.08 * Math.cos(angles[i]), cy + big * 1.08 * Math.sin(angles[i])];
      const x = width * 0.79;
      const y = cy + Math.tan(angles[i]) * (x - cx) * 0.62;
      const radius = Math.max(16, big * 0.22);
      const length = Math.hypot(x - from[0], y - from[1]);
      const cut = (radius + 6) / length;
      this.r.drawArrow(from[0], from[1], x - (x - from[0]) * cut, y - (y - from[1]) * cut, PARTICLES[item.id], 2.5, 9);
      drawDisc(this.r, x, y, radius, PARTICLES[item.id]);
      this._drawSymbol(item, x, y, radius);
      // The long name is split so that it stays inside the panel on a phone.
      const lines = item.id === 'anti-nu-e' ? ['อิเล็กตรอน', 'แอนตินิวทริโน'] : item.id === 'W-' ? ['ดับเบิลยู', 'โบซอนลบ'] : [item.nameTh];
      this.r.drawStackedLabel(lines, x, y + radius + 8 + lines.length * 8, { font: `bold 12px ${FONT_UI}`, color: COLORS.light });
    });
    this.r.drawLabel(`ประจุรวม: ${snapshot.text.total}`, width / 2, height - 26, { font: `bold 13px ${FONT_UI}`, color: COLORS.axis });
  }

  /** @private The antineutrino has a bar over ν and a small e. */
  _drawSymbol(item, x, y, radius) {
    const size = Math.round(radius * 0.85);
    const font = `bold ${size}px ${FONT_MONO}`;
    if (item.id !== 'anti-nu-e') {
      this.r.drawLabel(item.symbol, x, y + 1, { font, color: COLORS.dark });
      return;
    }
    this.r.drawLabel('ν', x - size * 0.2, y + 1, { font, color: COLORS.dark });
    this.r.drawLabel('e', x + size * 0.32, y + size * 0.3, { font: `bold ${Math.round(size * 0.65)}px ${FONT_MONO}`, color: COLORS.dark });
    this.r.drawLine(x - size * 0.5, y - size * 0.5, x + size * 0.1, y - size * 0.5, COLORS.dark, 2);
  }

  /** @private */
  _drawNucleon(snapshot, cx, cy, big) {
    drawDisc(this.r, cx, cy, big, COLORS.body, { stroke: COLORS.bodyBorder });
    const places = [[-0.44, 0.34], [0, -0.44], [0.44, 0.34]].map(([x, y]) => [cx + x * big, cy + y * big]);
    places.forEach(([x, y], i) => {
      const [nx, ny] = places[(i + 1) % 3];
      this.r.drawLine(x, y, nx, ny, COLORS.gluon, 2.5, [6, 5]);
    });
    snapshot.quarks.forEach((flavour, i) => drawQuark(this.r, ...places[i], big * 0.26, flavour, { highlight: i === snapshot.changedQuark }));
  }

  /** @private Protons and neutrons in rings around the centre; protons carry a plus sign. */
  _drawNucleus({ Z, A }, cx, cy, big) {
    const radius = big * 0.21;
    const rings = [[4, 0.3], [A - 4, 0.8]];
    const places = rings.flatMap(([count, distance], ring) => Array.from({ length: count }, (_, i) => {
      const angle = (2 * Math.PI * (i + ring * 0.5)) / count;
      return [cx + distance * big * Math.cos(angle), cy + distance * big * Math.sin(angle)];
    }));
    // The parent's neutrons and protons alternate; the last neutron in the list is the one that changes.
    const order = [0, 2, 5, 7, 9, 11, 13, 1, 3, 4, 6, 8, 10, 12];
    const protons = new Set(order.slice(0, Z));
    places.forEach(([x, y], i) => {
      const proton = protons.has(i);
      drawDisc(this.r, x, y, radius, proton ? PROTON : NEUTRON, { stroke: COLORS.panel, lineWidth: 1.5 });
      this.r.drawLabel(proton ? 'p' : 'n', x, y + 1, { font: `bold ${Math.round(radius)}px ${FONT_MONO}`, color: COLORS.dark });
    });
  }
}
