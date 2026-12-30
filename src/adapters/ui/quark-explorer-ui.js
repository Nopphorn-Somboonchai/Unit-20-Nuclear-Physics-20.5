/**
 * @file quark-explorer-ui.js
 * @description UI Adapter for SIM01 — building a particle from quarks. Binds `#sim01` in `index.html` to
 * `QuarkExplorer`: the mode, one group of chips per slot, and reset. It defines no physics.
 */

import { QuarkPlotter } from '../canvas/quark-plotter.js';
import { FLAVOUR_CHOICES, MODES, QuarkExplorer } from '../../application/quark-explorer.js';
import { buildNuclidePicker } from './nuclide-picker.js';
import { openCard } from './simulation-view.js';

export class QuarkExplorerUIAdapter {
  /** @returns {QuarkExplorer | null} The explorer, or null when `#sim01` is absent. */
  static init(root = document) {
    const card = openCard(root, 'sim01', 'ภาพควาร์กภายในอนุภาค');
    if (!card) return null;

    const chip = ({ id, labelTh }) => ({ id, element: labelTh, A: null, nameTh: labelTh, captionTh: '' });
    const modePicker = buildNuclidePicker(card.find('mode'), {
      name: 'sim01-mode', choices: Object.values(MODES).map(chip), onSelect: (id) => explorer.setMode(id)
    });
    const slotPickers = [0, 1, 2].map((index) => buildNuclidePicker(card.find(`slot-${index}`), {
      name: `sim01-slot-${index}`, choices: FLAVOUR_CHOICES.map(chip), onSelect: (id) => explorer.setSlot(index, id)
    }));
    const showEquation = card.createEquation();

    const onUpdate = (snapshot) => {
      modePicker.select(snapshot.modeId);
      slotPickers.forEach((picker, i) => {
        picker.select(snapshot.slots[i]);
        const kind = snapshot.slotKinds[i];
        card.find(`slot-${i}-field`).classList.toggle('hidden', kind === undefined);
        if (kind) card.find(`slot-${i}-label`).textContent = `ช่องที่ ${i + 1}: ${kind}`;
      });
      showEquation(snapshot.equationLatex);
      card.showText(snapshot);
    };

    const explorer = new QuarkExplorer({ plotter: card.createPlotter(QuarkPlotter), onUpdate });
    card.redrawOnResize(explorer);
    card.onClick('reset', () => explorer.reset());
    return explorer;
  }
}
