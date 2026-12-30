/**
 * @file simulation-view.js
 * @description What the four simulation cards have in common: finding the elements of a card, showing a
 * snapshot as text, the canvas with its fallback, and the equation. DOM is written with textContent and
 * attributes only.
 */

import { CanvasRenderer } from '../canvas/canvas-renderer.js';
import { KaTeXAdapter } from '../formula/katex-adapter.js';

/**
 * @param {string} id - "sim01" … "info01".
 * @returns {object | null} The helpers of the card, or null when the card is absent.
 */
export function openCard(root, id, canvasLabel) {
  const host = root.getElementById(id);
  if (!host) return null;
  const find = (name) => host.querySelector(`#${id}-${name}`);
  const canvas = find('canvas');
  const description = find('description');
  let renderer = null;

  return {
    host,
    canvas,
    find,
    /**
     * Attach a click handler to a button of the card. When the click disables that button, the focus
     * moves to `fallback`, so a keyboard user does not lose their place.
     */
    onClick(name, handler, fallback = null) {
      const button = find(name);
      button.addEventListener('click', () => {
        handler();
        if (button.disabled && fallback) find(fallback).focus();
      });
    },

    /** Fill the read-outs, the status line and the name of the canvas. */
    showText(snapshot) {
      host.querySelectorAll('[data-value]').forEach((el) => {
        el.textContent = snapshot.text[el.dataset.value];
      });
      if (description.textContent !== snapshot.summaryTh) description.textContent = snapshot.summaryTh;
      canvas.setAttribute('aria-label', `${canvasLabel}: ${snapshot.summaryTh}`);
    },

    /** @returns {object | null} The plotter, or null when the browser has no canvas: the text still works. */
    createPlotter(PlotterClass) {
      try {
        renderer = new CanvasRenderer(canvas);
        return new PlotterClass(renderer);
      } catch (err) {
        console.warn(`[${id}] Canvas is not available; showing text only.`, err);
        return null;
      }
    },

    /** Draw again whenever the canvas changes size. */
    redrawOnResize(explorer) {
      if (renderer) renderer.onResize = () => explorer.render();
    },

    /** An equation that is typeset again only when it changes, and once more when KaTeX has loaded. */
    createEquation() {
      const target = find('equation');
      let shown = '';
      if (typeof window !== 'undefined' && document.readyState !== 'complete') {
        window.addEventListener('load', () => KaTeXAdapter.render(shown, target, true));
      }
      return (latex) => {
        if (latex === shown) return;
        shown = latex;
        KaTeXAdapter.render(latex, target, true);
      };
    }
  };
}
