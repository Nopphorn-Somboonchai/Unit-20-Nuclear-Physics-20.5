/**
 * @file plot-style.js
 * @description Colours, fonts and small drawing helpers shared by the plotters of 20.5: the panel, one
 * particle as a disc, and the bar over the letter of an antiparticle.
 */

export const COLORS = Object.freeze({
  background: '#090D16', panel: '#0f172a', panelBorder: '#1e293b', axis: '#cbd5e1', tick: '#94a3b8', title: '#67e8f9',
  body: '#1e293b', bodyBorder: '#64748b', gluon: '#4ade80', selected: '#fbbf24', photon: '#a3e635', source: '#fb7185', dark: '#0f172a', light: '#f8fafc'
});
export const FLAVOUR_COLORS = Object.freeze({ u: '#38bdf8', d: '#f59e0b', s: '#c084fc' });
export const GROUP_COLORS = Object.freeze({ quark: '#38bdf8', lepton: '#a3e635', carrier: '#f472b6', higgs: '#fbbf24' });
export const FONT_UI = 'Prompt, Sarabun, sans-serif';
export const FONT_MONO = 'Fira Code, monospace';

/** Clear the canvas and draw the panel with its title. @returns {number} the padding used. */
export function drawPanel(renderer, title) {
  const { width, height } = renderer;
  const compact = width < 480;
  const pad = compact ? 8 : 14;
  renderer.clear(COLORS.background);
  renderer.drawRoundedRect(pad, pad, width - 2 * pad, height - 2 * pad, 10, { fill: COLORS.panel, stroke: COLORS.panelBorder });
  renderer.drawLabel(title, pad + 10, pad + 16, { font: `bold ${compact ? 11 : 12}px ${FONT_UI}`, color: COLORS.title, align: 'left' });
  return pad;
}

export function drawDisc(renderer, x, y, radius, fill, { stroke = null, lineWidth = 2, dash = [] } = {}) {
  const { ctx } = renderer;
  ctx.save();
  ctx.beginPath();
  ctx.arc(x, y, radius, 0, 2 * Math.PI);
  ctx.fillStyle = fill;
  ctx.fill();
  if (stroke) {
    ctx.setLineDash(dash);
    ctx.strokeStyle = stroke;
    ctx.lineWidth = lineWidth;
    ctx.stroke();
  }
  ctx.restore();
}

/** One quark; an antiquark has a dashed outline and a bar over its letter, so it never relies on colour. */
export function drawQuark(renderer, x, y, radius, flavour, { anti = false, highlight = false } = {}) {
  drawDisc(renderer, x, y, radius, FLAVOUR_COLORS[flavour], {
    stroke: highlight ? COLORS.light : anti ? COLORS.light : null, lineWidth: highlight ? 4 : 2, dash: anti ? [5, 4] : []
  });
  renderer.drawLabel(flavour, x, y + 1, { font: `bold ${Math.round(radius * 0.95)}px ${FONT_MONO}`, color: COLORS.dark });
  if (anti) renderer.drawLine(x - radius * 0.32, y - radius * 0.58, x + radius * 0.32, y - radius * 0.58, COLORS.dark, 2.5);
}
